#!/usr/bin/env python3
"""Learning with Games: accounts and progress sync.

One file, Python standard library only (3.6 or later), one SQLite file of data.
It listens on 127.0.0.1 and is meant to sit behind the web server that serves the games,
which passes it every address under <site>/learning/api/.

  python3 sync.py serve                  run it (LWG_DATA is the data folder, LWG_PORT the port)
  python3 sync.py adduser NAME           make an account; the password is asked for, never shown
  python3 sync.py passwd NAME            set a new password and sign that account out everywhere
  python3 sync.py users                  list accounts, their games and how many devices are signed in
  python3 sync.py deluser NAME           remove an account and everything saved for it
  python3 sync.py history NAME GAME      list the earlier copies kept for one game
  python3 sync.py restore NAME GAME VER  make an earlier copy the current one
  python3 sync.py backup                 write a dated copy of the data file next to it, keep the newest 14

What it keeps: for each account and each game, the latest saved progress and the ten copies before it.
There is no way to sign up from the web: accounts are made with adduser on the server.
A password is stored only as a salted hash. A signed-in device holds a random token in a cookie
that scripts cannot read; the server keeps only the hash of that token.
"""
import argparse, getpass, hashlib, hmac, json, mimetypes, os, re, secrets, shutil, sqlite3, sys, threading, time
from http.server import BaseHTTPRequestHandler, HTTPServer
from socketserver import ThreadingMixIn

DATA = os.environ.get('LWG_DATA', '/var/lib/lwg-sync')
COOKIE = 'lwg_s'
COOKIE_PATH = os.environ.get('LWG_COOKIE_PATH', '/learning/')
INSECURE = os.environ.get('LWG_INSECURE') == '1'          # tests on http://localhost only: the cookie is sent without https
ORIGINS = [o for o in os.environ.get('LWG_ORIGIN', '').split(',') if o]   # if set, a write must come from one of these sites
YEAR = 365 * 86400
MAX_BODY = 1500000        # one game's saved progress, in bytes
KEEP = 10                 # earlier copies kept for each game
GAME = re.compile(r'^learning-[a-z0-9-]{1,40}$')
NAME = re.compile(r'^[a-z0-9][a-z0-9_.-]{2,31}$')
MIN_PW = 6
SCHEMA = """
create table if not exists users(id integer primary key, name text unique not null, pw text not null, created integer not null);
create table if not exists sessions(tok text primary key, user integer not null references users(id) on delete cascade, created integer not null, expires integer not null, seen integer not null, ua text);
create table if not exists states(user integer not null references users(id) on delete cascade, game text not null, ver integer not null, at integer not null, meta text, data text not null, primary key(user, game));
create table if not exists history(user integer not null references users(id) on delete cascade, game text not null, ver integer not null, at integer not null, data text not null, primary key(user, game, ver));
create table if not exists fails(k text not null, at integer not null);
create index if not exists fails_k on fails(k, at);
"""


def db():
    os.makedirs(DATA, exist_ok=True)
    c = sqlite3.connect(os.path.join(DATA, 'lwg.db'), timeout=15, isolation_level=None)
    c.execute('pragma journal_mode=wal')
    c.execute('pragma foreign_keys=on')
    return c


def init():
    c = db()
    c.executescript(SCHEMA)
    c.close()
    try:
        os.chmod(os.path.join(DATA, 'lwg.db'), 0o600)
    except OSError:
        pass


# ---------- passwords ----------
def hash_pw(pw, salt=None, alg=None):
    salt = salt or secrets.token_bytes(16)
    raw = pw.encode('utf-8')
    if alg in (None, 'scrypt') and hasattr(hashlib, 'scrypt'):
        try:
            h = hashlib.scrypt(raw, salt=salt, n=2 ** 14, r=8, p=1, dklen=32, maxmem=64 * 1024 * 1024)
            return 'scrypt$%s$%s' % (salt.hex(), h.hex())
        except Exception:
            if alg == 'scrypt':
                raise
    h = hashlib.pbkdf2_hmac('sha256', raw, salt, 310000)
    return 'pbkdf2$%s$%s' % (salt.hex(), h.hex())


def check_pw(pw, stored):
    try:
        alg, salt, _ = stored.split('$')
        return hmac.compare_digest(hash_pw(pw, bytes.fromhex(salt), alg), stored)
    except Exception:
        return False


DUMMY = hash_pw('not a real password')      # checked when the name is unknown, so both cases take the same time
tok_hash = lambda t: hashlib.sha256(t.encode('ascii', 'ignore')).hexdigest()
now = lambda: int(time.time())


# ---------- what the web side can ask ----------
class Refuse(Exception):
    def __init__(self, code, why, extra=None):
        Exception.__init__(self, why)
        self.code, self.why, self.extra = code, why, extra or {}


def too_many(c, name, ip):
    t = now()
    c.execute('delete from fails where at < ?', (t - 3600,))
    n = c.execute('select count(*) from fails where k = ? and at > ?', ('n:' + name, t - 900)).fetchone()[0]
    i = c.execute('select count(*) from fails where k = ? and at > ?', ('i:' + ip, t - 900)).fetchone()[0]
    return n >= 10 or i >= 30


def login(c, body, ip, ua):
    name = str(body.get('name', '')).strip().lower()
    pw = str(body.get('password', ''))
    if not name or not pw or len(pw) > 200 or len(name) > 64:
        raise Refuse(400, 'missing')
    if too_many(c, name, ip):
        raise Refuse(429, 'wait')
    row = c.execute('select id, name, pw from users where name = ?', (name,)).fetchone()
    ok = check_pw(pw, row[2] if row else DUMMY) and bool(row)
    if not ok:
        c.execute('insert into fails(k, at) values(?, ?), (?, ?)', ('n:' + name, now(), 'i:' + ip, now()))
        raise Refuse(401, 'wrong')
    c.execute('delete from fails where k = ?', ('n:' + name,))
    tok = secrets.token_urlsafe(32)
    c.execute('insert into sessions(tok, user, created, expires, seen, ua) values(?, ?, ?, ?, ?, ?)', (tok_hash(tok), row[0], now(), now() + YEAR, now(), (ua or '')[:200]))
    return row[1], tok


def who(c, tok):
    """The signed-in account for a cookie, or None. Returns (id, name, renew): renew is true about once a week, to push the year forward."""
    if not tok:
        return None
    h = tok_hash(tok)
    row = c.execute('select s.user, u.name, s.expires from sessions s join users u on u.id = s.user where s.tok = ?', (h,)).fetchone()
    if not row:
        return None
    if row[2] < now():
        c.execute('delete from sessions where tok = ?', (h,))
        return None
    renew = row[2] - now() < YEAR - 7 * 86400
    if renew:
        c.execute('update sessions set expires = ?, seen = ? where tok = ?', (now() + YEAR, now(), h))
    return row[0], row[1], renew


def clean_data(data):
    if not isinstance(data, dict) or not data or len(data) > 8:
        raise Refuse(400, 'shape')
    for k, v in data.items():
        if not isinstance(k, str) or not isinstance(v, str) or len(k) > 80:
            raise Refuse(400, 'shape')
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'), sort_keys=True)


def clean_meta(meta):
    if not isinstance(meta, dict):
        return '{}'
    out = {}
    for k in ('pct', 'at', 'xp'):
        if isinstance(meta.get(k), (int, float)):
            out[k] = meta[k]
    return json.dumps(out)


def put_state(c, user, game, body):
    text = clean_data(body.get('data'))
    if len(text.encode('utf-8')) > MAX_BODY:
        raise Refuse(413, 'big')
    c.execute('begin immediate')
    try:
        cur = c.execute('select ver, at, meta, data from states where user = ? and game = ?', (user, game)).fetchone()
        if cur and cur[3] == text:
            c.execute('commit')
            return {'ver': cur[0], 'at': cur[1], 'same': True}
        if cur and not body.get('force') and body.get('base') != cur[0]:
            c.execute('commit')
            raise Refuse(409, 'newer', {'ver': cur[0], 'at': cur[1], 'meta': json.loads(cur[2] or '{}')})
        ver, at = (cur[0] if cur else 0) + 1, now()
        if cur:
            c.execute('insert or replace into history(user, game, ver, at, data) values(?, ?, ?, ?, ?)', (user, game, cur[0], cur[1], cur[3]))
            c.execute('delete from history where user = ? and game = ? and ver <= ?', (user, game, cur[0] - KEEP))
        c.execute('insert or replace into states(user, game, ver, at, meta, data) values(?, ?, ?, ?, ?, ?)', (user, game, ver, at, clean_meta(body.get('meta')), text))
        c.execute('commit')
        return {'ver': ver, 'at': at}
    except Refuse:
        raise
    except Exception:
        c.execute('rollback')
        raise


class Handler(BaseHTTPRequestHandler):
    server_version = 'lwg-sync'
    protocol_version = 'HTTP/1.0'       # one answer, then the line is closed: nothing half-read is left behind
    static = None

    def log_message(self, fmt, *args):
        pass

    def ip(self):
        h = self.headers
        return (h.get('CF-Connecting-IP') or h.get('X-Real-IP') or (h.get('X-Forwarded-For') or '').split(',')[0].strip() or self.client_address[0])[:64]

    def cookie(self):
        for part in (self.headers.get('Cookie') or '').split(';'):
            k, _, v = part.strip().partition('=')
            if k == COOKIE:
                return v
        return None

    def set_cookie(self, tok, age):
        return '%s=%s; Path=%s; Max-Age=%d; HttpOnly; SameSite=Lax%s' % (COOKIE, tok, COOKIE_PATH, age, '' if INSECURE else '; Secure')

    def send(self, code, obj, cookie=None):
        raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if cookie:
            self.send_header('Set-Cookie', cookie)
        self.end_headers()
        self.wfile.write(raw)

    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n > MAX_BODY + 20000:
            raise Refuse(413, 'big')
        raw = self.rfile.read(n) if n else b''
        try:
            obj = json.loads(raw.decode('utf-8')) if raw else {}
        except ValueError:
            raise Refuse(400, 'json')
        if not isinstance(obj, dict):
            raise Refuse(400, 'json')
        return obj

    def route(self, method):
        path = self.path.split('?')[0]
        m = re.search(r'/api/(.*)$', path)
        if not m:
            if method == 'GET' and self.static:
                return self.file(path)
            raise Refuse(404, 'no')
        parts = [p for p in m.group(1).split('/') if p]
        if method != 'GET':
            # a write must carry this header: a page of another site cannot add it without this server's leave, which it never gives
            if self.headers.get('X-LWG') != '1':
                raise Refuse(403, 'header')
            if ORIGINS and self.headers.get('Origin') and self.headers.get('Origin') not in ORIGINS:
                raise Refuse(403, 'origin')
        body = self.body() if method != 'GET' else {}
        c = db()
        try:
            return self.answer(c, method, parts, body)
        finally:
            c.close()

    def answer(self, c, method, parts, body):
        if method == 'POST' and parts == ['login']:
            name, tok = login(c, body, self.ip(), self.headers.get('User-Agent'))
            return self.send(200, {'user': name}, self.set_cookie(tok, YEAR))
        tok = self.cookie()
        me = who(c, tok)
        keep = self.set_cookie(tok, YEAR) if me and me[2] else None
        if method == 'GET' and parts == ['me']:
            return self.send(200, {'user': me[1] if me else None}, keep)
        if method == 'POST' and parts == ['logout']:
            if tok:
                c.execute('delete from sessions where tok = ?', (tok_hash(tok),))
            return self.send(200, {'ok': True}, self.set_cookie('', 0))
        if not me:
            raise Refuse(401, 'signin')
        user = me[0]
        if method == 'POST' and parts == ['logout-all']:
            c.execute('delete from sessions where user = ?', (user,))
            return self.send(200, {'ok': True}, self.set_cookie('', 0))
        if method == 'POST' and parts == ['password']:
            old, new = str(body.get('old', '')), str(body.get('new', ''))
            if len(new) < MIN_PW or len(new) > 200:
                raise Refuse(400, 'short')
            if too_many(c, me[1], self.ip()):
                raise Refuse(429, 'wait')
            if not check_pw(old, c.execute('select pw from users where id = ?', (user,)).fetchone()[0]):
                c.execute('insert into fails(k, at) values(?, ?)', ('n:' + me[1], now()))
                raise Refuse(401, 'wrong')
            c.execute('update users set pw = ? where id = ?', (hash_pw(new), user))
            c.execute('delete from sessions where user = ? and tok != ?', (user, tok_hash(tok)))      # every other device is signed out
            return self.send(200, {'ok': True}, keep)
        if method == 'GET' and parts == ['state']:
            rows = c.execute('select game, ver, at, meta from states where user = ?', (user,)).fetchall()
            return self.send(200, {'user': me[1], 'games': {g: {'ver': v, 'at': a, 'meta': json.loads(m or '{}')} for g, v, a, m in rows}}, keep)
        if len(parts) >= 2 and parts[0] in ('state', 'history') and not GAME.match(parts[1]):
            raise Refuse(400, 'game')
        if method == 'GET' and len(parts) == 2 and parts[0] == 'state':
            row = c.execute('select ver, at, meta, data from states where user = ? and game = ?', (user, parts[1])).fetchone()
            if not row:
                raise Refuse(404, 'none')
            return self.send(200, {'ver': row[0], 'at': row[1], 'meta': json.loads(row[2] or '{}'), 'data': json.loads(row[3])}, keep)
        if method == 'PUT' and len(parts) == 2 and parts[0] == 'state':
            return self.send(200, put_state(c, user, parts[1], body), keep)
        if method == 'GET' and len(parts) == 2 and parts[0] == 'history':
            rows = c.execute('select ver, at from history where user = ? and game = ? order by ver desc', (user, parts[1])).fetchall()
            return self.send(200, {'copies': [{'ver': v, 'at': a} for v, a in rows]}, keep)
        if method == 'GET' and len(parts) == 3 and parts[0] == 'history' and parts[2].isdigit():
            row = c.execute('select ver, at, data from history where user = ? and game = ? and ver = ?', (user, parts[1], int(parts[2]))).fetchone()
            if not row:
                raise Refuse(404, 'none')
            return self.send(200, {'ver': row[0], 'at': row[1], 'data': json.loads(row[2])}, keep)
        raise Refuse(404, 'no')

    def file(self, path):
        """For trying things out on one's own computer only (serve --static DIR): the games' pages, under the cookie path."""
        rel = path[len(COOKIE_PATH):] if path.startswith(COOKIE_PATH) else None
        if rel is None:
            raise Refuse(404, 'no')
        full = os.path.realpath(os.path.join(self.static, rel or 'index.html'))
        if os.path.isdir(full):
            full = os.path.join(full, 'index.html')
        if not full.startswith(os.path.realpath(self.static) + os.sep) or not os.path.isfile(full):
            raise Refuse(404, 'no')
        with open(full, 'rb') as f:
            raw = f.read()
        self.send_response(200)
        self.send_header('Content-Type', mimetypes.guess_type(full)[0] or 'application/octet-stream')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(raw)

    def handle_one(self, method):
        try:
            self.route(method)
        except Refuse as e:
            out = {'error': e.why}
            out.update(e.extra)
            self.send(e.code, out)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            sys.stderr.write('error %s %s: %r\n' % (method, self.path.split('?')[0], e))
            try:
                self.send(500, {'error': 'server'})
            except Exception:
                pass

    def do_GET(self):
        self.handle_one('GET')

    def do_POST(self):
        self.handle_one('POST')

    def do_PUT(self):
        self.handle_one('PUT')


class Server(ThreadingMixIn, HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def serve(host, port, static=None):
    init()
    Handler.static = static
    srv = Server((host, port), Handler)
    sys.stderr.write('lwg-sync listening on %s:%d, data in %s\n' % (host, srv.server_address[1], DATA))
    return srv


# ---------- commands typed on the server ----------
def ask_pw(stdin):
    if stdin:
        pw = sys.stdin.readline().rstrip('\n')
    else:
        pw = getpass.getpass('New password for this learning account: ')
        if pw != getpass.getpass('The same password again: '):
            sys.exit('The two passwords differ. Nothing was changed.')
    if len(pw) < MIN_PW:
        sys.exit('A password needs at least %d characters. Nothing was changed.' % MIN_PW)
    return pw


def user_id(c, name):
    row = c.execute('select id from users where name = ?', (name.lower(),)).fetchone()
    if not row:
        sys.exit('There is no account called %s.' % name)
    return row[0]


def backup():
    init()
    src = os.path.join(DATA, 'lwg.db')
    dst = os.path.join(DATA, 'backup-%s.db' % time.strftime('%Y%m%d-%H%M%S'))
    a = sqlite3.connect(src)
    if hasattr(a, 'backup'):
        b = sqlite3.connect(dst)
        a.backup(b)
        b.close()
    else:
        a.execute('begin immediate')
        shutil.copyfile(src, dst)
        a.execute('rollback')
    a.close()
    os.chmod(dst, 0o600)
    old = sorted(f for f in os.listdir(DATA) if f.startswith('backup-') and f.endswith('.db'))[:-14]
    for f in old:
        os.remove(os.path.join(DATA, f))
    print('Saved %s' % dst)


def main(argv=None):
    p = argparse.ArgumentParser(description='Learning with Games: accounts and progress sync')
    sub = p.add_subparsers(dest='cmd')
    s = sub.add_parser('serve'); s.add_argument('--host', default=os.environ.get('LWG_HOST', '127.0.0.1')); s.add_argument('--port', type=int, default=int(os.environ.get('LWG_PORT', '8787'))); s.add_argument('--static')
    for name in ('adduser', 'passwd'):
        s = sub.add_parser(name); s.add_argument('name'); s.add_argument('--password-stdin', action='store_true')
    sub.add_parser('users'); sub.add_parser('backup')
    s = sub.add_parser('deluser'); s.add_argument('name')
    s = sub.add_parser('history'); s.add_argument('name'); s.add_argument('game')
    s = sub.add_parser('restore'); s.add_argument('name'); s.add_argument('game'); s.add_argument('ver', type=int)
    a = p.parse_args(argv)
    if a.cmd == 'serve':
        srv = serve(a.host, a.port, a.static)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
        return
    if a.cmd == 'backup':
        return backup()
    if not a.cmd:
        p.print_help()
        return
    init()
    c = db()
    if a.cmd == 'adduser':
        name = a.name.strip().lower()
        if not NAME.match(name):
            sys.exit('A name is 3 to 32 of: small letters, digits, dot, dash, underscore. It starts with a letter or a digit.')
        if c.execute('select 1 from users where name = ?', (name,)).fetchone():
            sys.exit('There is already an account called %s.' % name)
        c.execute('insert into users(name, pw, created) values(?, ?, ?)', (name, hash_pw(ask_pw(a.password_stdin)), now()))
        print('Account %s is made.' % name)
    elif a.cmd == 'passwd':
        uid = user_id(c, a.name)
        c.execute('update users set pw = ? where id = ?', (hash_pw(ask_pw(a.password_stdin)), uid))
        c.execute('delete from sessions where user = ?', (uid,))
        print('New password set for %s. Every device is signed out.' % a.name.lower())
    elif a.cmd == 'users':
        for uid, name, created in c.execute('select id, name, created from users order by name').fetchall():
            games = c.execute('select count(*) from states where user = ?', (uid,)).fetchone()[0]
            devs = c.execute('select count(*) from sessions where user = ? and expires > ?', (uid, now())).fetchone()[0]
            print('%-20s made %s, %d games saved, signed in on %d devices' % (name, time.strftime('%Y-%m-%d', time.localtime(created)), games, devs))
    elif a.cmd == 'deluser':
        uid = user_id(c, a.name)
        c.execute('delete from users where id = ?', (uid,))
        print('Account %s and everything saved for it are removed.' % a.name.lower())
    elif a.cmd == 'history':
        uid = user_id(c, a.name)
        cur = c.execute('select ver, at from states where user = ? and game = ?', (uid, a.game)).fetchone()
        if cur:
            print('now      version %d, saved %s' % (cur[0], time.strftime('%Y-%m-%d %H:%M', time.localtime(cur[1]))))
        for ver, at in c.execute('select ver, at from history where user = ? and game = ? order by ver desc', (uid, a.game)).fetchall():
            print('earlier  version %d, saved %s' % (ver, time.strftime('%Y-%m-%d %H:%M', time.localtime(at))))
    elif a.cmd == 'restore':
        uid = user_id(c, a.name)
        row = c.execute('select data from history where user = ? and game = ? and ver = ?', (uid, a.game, a.ver)).fetchone()
        if not row:
            sys.exit('There is no earlier copy with that version.')
        out = put_state(c, uid, a.game, {'data': json.loads(row[0]), 'force': True})
        print('Version %d is the current copy again, as version %d. Devices pick it up the next time they open the game.' % (a.ver, out['ver']))
    c.close()


if __name__ == '__main__':
    main()
