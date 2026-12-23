#!/usr/bin/env python3
"""Serve the game on this computer and fetch the latest bars for one stock when the Today screen asks.

  python3 scripts/serve.py            # then open http://127.0.0.1:4188
  python3 scripts/serve.py 5000       # another port

Only this computer can reach it. Besides the game's files it answers one request:

  /api/quote?code=159915    daily bars, 60-minute bars and the latest price for one A-share, China ETF or US ticker

Prices come from the same public sources as scripts/fetch_data.py (Sina for China, Yahoo for the US).
Nothing else leaves the computer: the analysis runs in the browser.
"""
import datetime as dt, json, re, sys, time, urllib.parse, urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import fetch_data as F

ROOT = Path(__file__).resolve().parent.parent
CN_TZ = dt.timezone(dt.timedelta(hours=8))
KNOWN = {(s if m == "US" else s[2:]): (en, zh) for m, lst in (("US", F.US), ("CN", F.CN), ("ETF", F.ETF)) for s, en, zh, *_ in lst}
BROAD = {"159915": ("ChiNext ETF", "创业板ETF"), "510300": ("CSI 300 ETF", "沪深300ETF"), "510050": ("SSE 50 ETF", "上证50ETF"), "510500": ("CSI 500 ETF", "中证500ETF"),
         "512100": ("CSI 1000 ETF", "中证1000ETF"), "588000": ("STAR 50 ETF", "科创50ETF"), "159949": ("ChiNext 50 ETF", "创业板50ETF")}
CACHE = {}


def symbol(code):
    """159915 -> ('ETF', 'sz159915'); 600519 -> ('CN', 'sh600519'); AAPL -> ('US', 'AAPL')."""
    if re.fullmatch(r"[A-Z]{1,5}([.-][A-Z])?", code): return "US", code
    if not re.fullmatch(r"[0-9]{6}", code): raise ValueError("code")
    if code[0] in "69": return "CN", "sh" + code
    if code[0] == "5": return "ETF", "sh" + code
    if code[0] == "1": return "ETF", "sz" + code
    if code[0] in "023": return "CN", "sz" + code
    raise ValueError("code")


def live_cn(sym):
    """Name and latest trade from Sina's quote line (GBK text)."""
    req = urllib.request.Request(f"https://hq.sinajs.cn/list={sym}", headers={**F.UA, "Referer": "https://finance.sina.com.cn/"})
    with urllib.request.urlopen(req, timeout=15) as r: raw = r.read().decode("gbk", "replace")
    p = raw.split('"')[1].split(",")
    if len(p) < 32 or not p[0]: raise LookupError("unknown")
    return {"name": p[0], "prev": float(p[2]), "price": float(p[3]), "at": f"{p[30]} {p[31][:5]}"}


def flow_cn(sym, pages=3):
    """大单 net flow for about the last 300 days, in basis points of traded amount."""
    out = {}
    for page in range(1, pages + 1):
        j = F.get("https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/MoneyFlow.ssl_qsfx_lscjfb"
                  f"?page={page}&num=100&sort=opendate&asc=0&daima={sym}", "https://vip.stock.finance.sina.com.cn/")
        if not j: break
        for x in j:
            tot = sum(float(x[k] or 0) for k in ("r0", "r1", "r2", "r3"))
            if tot > 0: out[x["opendate"]] = round((float(x["r0_net"]) + float(x["r1_net"])) / tot * 1e4)
    return out


def hours_cn(sym, n=480):
    """60-minute bars, newest last. Each is stamped with the minute it ends; the newest may be unfinished."""
    raw = F.get(f"https://money.finance.sina.com.cn/quotes_service/api/json_v2.php/CN_MarketData.getKLineData?symbol={sym}&scale=60&ma=no&datalen={n}", "https://finance.sina.com.cn/")
    return [[x["day"][:16]] + [float(x[k]) for k in ("open", "high", "low", "close", "volume")] for x in raw]


def hours_us(sym):
    r = F.get(f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}?range=60d&interval=60m")["chart"]["result"][0]; q = r["indicators"]["quote"][0]; out = []
    for i, t in enumerate(r["timestamp"]):
        b = [q[k][i] for k in ("open", "high", "low", "close", "volume")]; w = dt.datetime.fromtimestamp(t, F.NY)
        if None in b or not (9 <= w.hour < 16) or w.minute != 30: continue   # Yahoo adds an extra point stamped with the current minute
        end = min(w + dt.timedelta(hours=1), w.replace(hour=16, minute=0))
        out.append([end.strftime("%Y-%m-%d %H:%M")] + b)
    m = r["meta"]
    return out, {"name": m.get("shortName") or m.get("longName") or sym, "prev": m.get("chartPreviousClose"), "price": m.get("regularMarketPrice"),
                 "at": dt.datetime.fromtimestamp(m.get("regularMarketTime", time.time()), F.NY).strftime("%Y-%m-%d %H:%M")}


def trading(mkt):
    now = dt.datetime.now(F.NY if mkt == "US" else CN_TZ); t = now.hour * 60 + now.minute
    if now.weekday() > 4: return False
    return 570 <= t < 960 if mkt == "US" else (570 <= t < 690 or 780 <= t < 900)


def quote(code):
    mkt, sym = symbol(code)
    hit = CACHE.get(code)
    if hit and time.time() - hit[0] < 20: return hit[1]
    if mkt == "US":
        rows = F.yahoo(sym); hr, q = hours_us(sym); flow = None
    else:
        q = live_cn(sym); rows = F.sina(sym); hr = hours_cn(sym)
        try: flow = flow_cn(sym)
        except Exception: flow = None
    rows = [r for r in rows if r[3] > 0 and r[3] <= min(r[1], r[4]) * 1.0001 and r[2] >= max(r[1], r[4]) * .9999]
    if len(rows) < 260: raise LookupError("short")
    # Put the hourly bars on the adjusted scale of the daily close. Recent days need no change; older ones may sit before a payout.
    close = {r[0]: r[4] for r in rows}; last = {}
    for b in hr: last[b[0][:10]] = b[4]
    scaled = hr
    for b in scaled:
        d = b[0][:10]; m = close[d] / last[d] if d in close and abs(close[d] / last[d] - 1) >= .02 else 1.0
        b[1:5] = [F.sig(x * m) for x in b[1:5]]
    if mkt == "US" and rows[-1][0] < q["at"][:10]: q["prev"] = F.sig(rows[-1][4])
    zh = q["name"] + ("ETF" if mkt == "ETF" and "ETF" not in q["name"].upper() else "")
    en, zh = KNOWN.get(code) or BROAD.get(code) or (zh, zh)
    s = {"k": code, "m": mkt, "en": en, "zh": zh, "d": [r[0] for r in rows]}
    for key, i in (("o", 1), ("h", 2), ("l", 3), ("c", 4)): s[key] = [F.sig(r[i]) for r in rows]
    s["v"] = [int(float(f"{r[5]:.4g}")) for r in rows]
    if flow: s["f"] = [flow.get(r[0]) for r in rows]
    s["hr"] = {"t": [b[0] for b in scaled], "o": [b[1] for b in scaled], "h": [b[2] for b in scaled], "l": [b[3] for b in scaled], "c": [b[4] for b in scaled], "v": [int(b[5]) for b in scaled]}
    s["quote"] = q; s["open"] = trading(mkt)
    s["fetched"] = dt.datetime.now(F.NY if mkt == "US" else CN_TZ).strftime("%Y-%m-%d %H:%M")
    CACHE[code] = (time.time(), s)
    return s


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)

    def send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Content-Length", str(len(body))); self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(body)

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        if u.path == "/api/ping": return self.send_json(200, {"ok": True})
        if u.path != "/api/quote": return super().do_GET()
        code = (urllib.parse.parse_qs(u.query).get("code") or [""])[0].strip().upper()
        try: self.send_json(200, quote(code))
        except ValueError: self.send_json(400, {"error": "code"})
        except LookupError as e: self.send_json(404, {"error": str(e)})
        except Exception as e:
            print("fetch failed:", code, repr(e), flush=True); self.send_json(502, {"error": "source"})

    def log_message(self, fmt, *a):
        if "/api/" in (a[0] if a else ""): super().log_message(fmt, *a)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4188
    print(f"Turning Point is at http://127.0.0.1:{port}   (Ctrl+C stops it)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
