"""Tests of sync.py: python3 server/test_sync.py   (standard library only; uses a throwaway data folder)"""
import http.client, json, os, sys, tempfile, threading, time, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sync

TMP = tempfile.mkdtemp(prefix='lwg-test-')
sync.DATA = TMP
SRV = sync.serve('127.0.0.1', 0)
PORT = SRV.server_address[1]
threading.Thread(target=SRV.serve_forever, daemon=True).start()


def add(name, pw):
    c = sync.db()
    c.execute('insert into users(name, pw, created) values(?, ?, ?)', (name, sync.hash_pw(pw), sync.now()))
    c.close()


class Dev:
    """One device: it keeps its own cookie."""
    def __init__(self):
        self.cookie = None

    def ask(self, method, path, body=None, header=True, raw=None):
        h = http.client.HTTPConnection('127.0.0.1', PORT, timeout=10)
        hs = {'Content-Type': 'application/json'}
        if header and method != 'GET':
            hs['X-LWG'] = '1'
        if self.cookie:
            hs['Cookie'] = 'lwg_s=' + self.cookie
        h.request(method, '/learning/api/' + path, raw if raw is not None else (json.dumps(body) if body is not None else None), hs)
        r = h.getresponse()
        text = r.read().decode('utf-8')
        sc = r.getheader('Set-Cookie')
        if sc:
            self.last_cookie = sc
            v = sc.split(';')[0].split('=', 1)[1]
            self.cookie = v or None
        h.close()
        return r.status, (json.loads(text) if text else None)

    def login(self, name, pw):
        return self.ask('POST', 'login', {'name': name, 'password': pw})


add('ann', 'ann-secret')
add('bob', 'bob-secret')
G = 'learning-gym'


class T(unittest.TestCase):
    def test_01_signed_out(self):
        d = Dev()
        self.assertEqual(d.ask('GET', 'me'), (200, {'user': None}))
        self.assertEqual(d.ask('GET', 'state')[0], 401)
        self.assertEqual(d.ask('PUT', 'state/' + G, {'data': {'show-up': '{}'}})[0], 401)

    def test_02_login_and_cookie(self):
        d = Dev()
        self.assertEqual(d.login('ann', 'nope')[0], 401)
        self.assertEqual(d.login('nobody', 'ann-secret')[0], 401)
        self.assertEqual(d.login('ANN', 'ann-secret'), (200, {'user': 'ann'}))
        for part in ('HttpOnly', 'SameSite=Lax', 'Secure', 'Path=/learning/', 'Max-Age=31536000'):
            self.assertIn(part, d.last_cookie)
        self.assertEqual(d.ask('GET', 'me')[1], {'user': 'ann'})
        stored = ''
        for f in os.listdir(TMP):                                        # the data file and its journal
            try:
                with open(os.path.join(TMP, f), 'rb') as fh:
                    stored += fh.read().decode('latin1')
            except FileNotFoundError:                                    # the journal is folded into the data file now and then
                pass
        self.assertIn('ann', stored)
        self.assertNotIn('ann-secret', stored); self.assertNotIn(d.cookie, stored)

    def test_03_two_devices_share_progress(self):
        a, b = Dev(), Dev()
        a.login('ann', 'ann-secret'); b.login('ann', 'ann-secret')
        s, r = a.ask('PUT', 'state/' + G, {'base': None, 'data': {'show-up': '{"n":1}', 'lwg:learning-gym': '{"pct":10}'}, 'meta': {'pct': 10, 'at': 5, 'junk': 'x'}})
        self.assertEqual((s, r['ver']), (200, 1))
        s, r = b.ask('GET', 'state')
        self.assertEqual(r['games'][G]['ver'], 1); self.assertEqual(r['games'][G]['meta'], {'pct': 10, 'at': 5})
        s, r = b.ask('GET', 'state/' + G)
        self.assertEqual(r['data']['show-up'], '{"n":1}')
        s, r = b.ask('PUT', 'state/' + G, {'base': 1, 'data': {'show-up': '{"n":2}'}})
        self.assertEqual((s, r['ver']), (200, 2))
        s, r = a.ask('PUT', 'state/' + G, {'base': 1, 'data': {'show-up': '{"n":99}'}})       # a did not see version 2
        self.assertEqual((s, r['error'], r['ver']), (409, 'newer', 2))
        self.assertEqual(a.ask('GET', 'state/' + G)[1]['data']['show-up'], '{"n":2}')
        s, r = a.ask('PUT', 'state/' + G, {'base': 1, 'force': True, 'data': {'show-up': '{"n":99}'}})
        self.assertEqual((s, r['ver']), (200, 3))
        s, r = a.ask('PUT', 'state/' + G, {'base': 0, 'data': {'show-up': '{"n":99}'}})       # the same again changes nothing
        self.assertEqual((s, r['ver'], r.get('same')), (200, 3, True))

    def test_04_earlier_copies(self):
        a = Dev(); a.login('ann', 'ann-secret')
        g = 'learning-stock'
        for i in range(1, 16):
            self.assertEqual(a.ask('PUT', 'state/' + g, {'base': i - 1 or None, 'data': {'k': str(i)}})[1]['ver'], i)
        copies = a.ask('GET', 'history/' + g)[1]['copies']
        self.assertEqual([c['ver'] for c in copies], list(range(14, 4, -1)))
        self.assertEqual(a.ask('GET', 'history/%s/7' % g)[1]['data'], {'k': '7'})
        self.assertEqual(a.ask('GET', 'history/%s/2' % g)[0], 404)

    def test_05_accounts_are_apart(self):
        a, b = Dev(), Dev()
        a.login('ann', 'ann-secret'); b.login('bob', 'bob-secret')
        a.ask('PUT', 'state/learning-philosophy', {'data': {'k': 'ann'}})
        self.assertEqual(b.ask('GET', 'state/learning-philosophy')[0], 404)
        self.assertNotIn('learning-philosophy', b.ask('GET', 'state')[1]['games'])

    def test_06_refusals(self):
        a = Dev(); a.login('ann', 'ann-secret')
        self.assertEqual(a.ask('PUT', 'state/' + G, {'data': {'k': 'v'}}, header=False)[0], 403)     # no X-LWG header: another site's form
        self.assertEqual(a.ask('POST', 'logout', {}, header=False)[0], 403)
        self.assertEqual(a.ask('PUT', 'state/../etc', {'data': {'k': 'v'}})[0], 400)
        self.assertEqual(a.ask('PUT', 'state/Learning-X', {'data': {'k': 'v'}})[0], 400)
        self.assertEqual(a.ask('PUT', 'state/' + G, {'data': {'k': 5}})[0], 400)
        self.assertEqual(a.ask('PUT', 'state/' + G, {'data': []})[0], 400)
        self.assertEqual(a.ask('PUT', 'state/' + G, raw='{not json')[0], 400)
        self.assertEqual(a.ask('PUT', 'state/' + G, {'data': {'k': 'x' * (sync.MAX_BODY + 10)}})[0], 413)
        self.assertEqual(a.ask('GET', 'nothing')[0], 404)
        self.assertEqual(a.ask('GET', 'me')[1], {'user': 'ann'})

    def test_07_sign_out(self):
        a, b, c = Dev(), Dev(), Dev()
        for d in (a, b, c):
            d.login('ann', 'ann-secret')
        self.assertEqual(a.ask('POST', 'logout', {})[0], 200)
        self.assertEqual(a.ask('GET', 'me')[1], {'user': None})
        self.assertEqual(b.ask('GET', 'me')[1], {'user': 'ann'})
        self.assertEqual(b.ask('POST', 'logout-all', {})[0], 200)
        old = c.cookie
        self.assertEqual(c.ask('GET', 'me')[1], {'user': None})
        c.cookie = old
        self.assertEqual(c.ask('GET', 'state')[0], 401)

    def test_08_password(self):
        add('cat', 'cat-secret')
        a, b = Dev(), Dev()
        a.login('cat', 'cat-secret'); b.login('cat', 'cat-secret')
        self.assertEqual(a.ask('POST', 'password', {'old': 'wrong', 'new': 'new-secret'})[0], 401)
        self.assertEqual(a.ask('POST', 'password', {'old': 'cat-secret', 'new': '123'})[0], 400)
        self.assertEqual(a.ask('POST', 'password', {'old': 'cat-secret', 'new': 'new-secret'})[0], 200)
        self.assertEqual(a.ask('GET', 'me')[1], {'user': 'cat'})          # this device stays
        self.assertEqual(b.ask('GET', 'state')[0], 401)                   # the other is signed out
        self.assertEqual(Dev().login('cat', 'cat-secret')[0], 401)
        self.assertEqual(Dev().login('cat', 'new-secret')[0], 200)

    def test_09_sessions_end_and_renew(self):
        a = Dev(); a.login('bob', 'bob-secret')
        c = sync.db()
        h = sync.tok_hash(a.cookie)
        c.execute('update sessions set expires = ? where tok = ?', (sync.now() + 100 * 86400, h))      # 100 days left: pushed back to a year
        a.last_cookie = None
        self.assertEqual(a.ask('GET', 'me')[1], {'user': 'bob'})
        self.assertIn('Max-Age=31536000', a.last_cookie or '')
        self.assertGreater(c.execute('select expires from sessions where tok = ?', (h,)).fetchone()[0], sync.now() + 360 * 86400)
        c.execute('update sessions set expires = ? where tok = ?', (sync.now() - 1, h))
        self.assertEqual(a.ask('GET', 'state')[0], 401)
        c.close()

    def test_10_guessing_is_slowed(self):
        add('dan', 'dan-secret')
        for i in range(10):
            self.assertEqual(Dev().login('dan', 'guess%d' % i)[0], 401)
        self.assertEqual(Dev().login('dan', 'dan-secret')[0], 429)        # even the right password waits now
        c = sync.db(); c.execute('update fails set at = at - 1000'); c.close()
        self.assertEqual(Dev().login('dan', 'dan-secret')[0], 200)

    def test_11_password_hash(self):
        h = sync.hash_pw('abc123')
        self.assertTrue(sync.check_pw('abc123', h)); self.assertFalse(sync.check_pw('abc124', h)); self.assertNotEqual(h, sync.hash_pw('abc123'))
        p = sync.hash_pw('abc123', alg='pbkdf2')
        self.assertTrue(p.startswith('pbkdf2$') and sync.check_pw('abc123', p))


if __name__ == '__main__':
    unittest.main(verbosity=1)
