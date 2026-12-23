#!/usr/bin/env python3
"""Builds data/panel.json: the 300 largest A-shares at every month-end since 2018, with what was known about each that day.

  python3 scripts/fetch_factors.py          # about 15 minutes; downloads are cached in data/cache

No hindsight
  who is in      ranked by market value on that day, not today. Companies later delisted are missing from the source.
  accounts       used only from their announcement date (NOTICE_DATE), never from the quarter end.
                 The source keeps only the latest version of each report, so a later restatement can leak in.
  return         bought at the NEXT day's open, sold at the open after the next month-end. A stock at limit-up that day cannot be bought.
Sources          Eastmoney data center (valuation, accounts), Sina (prices, splits, dividends). Standard library only.
"""
import json, math, statistics as st, sys, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); import fetch_data as fd
ROOT = Path(__file__).resolve().parent.parent / "data"; CACHE = ROOT / "cache"; CACHE.mkdir(exist_ok=True)
N, POOL, WARM = 300, 360, 252

def em(host, report, filt, cols, sort, order, size):
    q = urllib.parse.urlencode(dict(reportName=report, columns=cols, filter=filt, pageNumber=1, pageSize=size, sortTypes=order, sortColumns=sort, source="HSF10", client="PC"))
    r = fd.get(f"https://{host}?{q}").get("result"); return r["data"] if r else []
def cached(name, fn, fresh=False):
    p = CACHE / f"{name}.json"
    if p.exists() and not fresh: return json.loads(p.read_text())
    x = fn(); p.write_text(json.dumps(x, ensure_ascii=False, separators=(",", ":"))); return x
def top(day):
    r = em("datacenter-web.eastmoney.com/api/data/v1/get", "RPT_VALUEANALYSIS_DET", f"(TRADE_DATE='{day}')", "SECURITY_CODE,SECURITY_NAME_ABBR,BOARD_NAME,TOTAL_MARKET_CAP,PE_TTM,PB_MRQ,PCF_OCF_TTM", "TOTAL_MARKET_CAP", -1, 500)
    return [[x["SECURITY_CODE"], x["SECURITY_NAME_ABBR"], x["BOARD_NAME"], x["TOTAL_MARKET_CAP"], x["PE_TTM"], x["PB_MRQ"], x["PCF_OCF_TTM"]] for x in r if x["SECURITY_CODE"][0] in "036"][:POOL]
def accounts(code):                                                    # totals only: the feed's per-share share count is today's, even on old reports
    r = em("datacenter.eastmoney.com/securities/api/data/v1/get", "RPT_F10_FINANCE_MAINFINADATA", f'(SECUCODE="{code}.{"SH" if code[0] == "6" else "SZ"}")', "REPORT_DATE,NOTICE_DATE,TOTAL_EQUITY_PK,TOTALOPERATEREVE,PARENTNETPROFIT,NETCASH_OPERATE_PK,XSMLL,TOTAL_ASSETS_PK", "REPORT_DATE", -1, 60)
    return [[x["REPORT_DATE"][:10], (x["NOTICE_DATE"] or "")[:10]] + [x[k] for k in ("TOTAL_EQUITY_PK", "TOTALOPERATEREVE", "PARENTNETPROFIT", "NETCASH_OPERATE_PK", "XSMLL", "TOTAL_ASSETS_PK")] for x in r][::-1]
def prices(code): return fd.sina(("sh" if code[0] == "6" else "sz") + code, "2016-06-01", 2900)

LATEST = {"03-31": "04-30", "06-30": "08-31", "09-30": "10-31", "12-31": "04-30"}       # legal deadline, used if a date is missing
def known(acc, day):
    """Accounts announced by `day`, as {quarter end: row}."""
    out = {}
    for a in acc:
        q = a[0]; y = int(q[:4]) + (q[5:] == "12-31"); due = f"{y}-{LATEST.get(q[5:], '12-31')}"
        if (a[1] or due) <= day: out[q] = a
    return out
def ttm(K, q, f):
    """Last four quarters of a year-to-date figure."""
    a = K.get(q); x = f(a) if a else None
    if x is None or q[5:] == "12-31": return x
    y = int(q[:4]) - 1; p, l = K.get(f"{y}-12-31"), K.get(f"{y}{q[4:]}"); p, l = p and f(p), l and f(l)
    return None if p is None or l is None else x + p - l
def back(q, years): return f"{int(q[:4]) - years}{q[4:]}"
div = lambda a, b: a / b if a is not None and b and b > 0 else None

def facts(acc, day):
    K = known(acc, day)
    if not K: return {}
    q = max(K); a = K[q]; ni, rev = (lambda r: r[4]), (lambda r: r[3]); cfo = lambda r: r[5]
    eq, assets = a[2], a[7]
    gp = lambda r: r[3] * r[6] / 100 if r[3] is not None and r[6] is not None else None
    n0, n1, r0, r1, c0 = ttm(K, q, ni), ttm(K, back(q, 1), ni), ttm(K, q, rev), ttm(K, back(q, 1), rev), ttm(K, q, cfo)
    g = []                                                             # year-on-year change in trailing profit, scaled by equity, last 5 years
    for k in range(20):
        m = int(q[:4]) * 4 + int(q[5:7]) // 3 - 1 - k; z = f"{m // 4}-{('03-31', '06-30', '09-30', '12-31')[m % 4]}"; x, y, e = ttm(K, z, ni), ttm(K, back(z, 1), ni), K.get(z)
        if x is not None and y is not None and e and e[2] and e[2] > 0: g.append((x - y) / e[2])
    def slope(f):                                                      # 5-year trend of annual figures over their average size, as in Barra's growth descriptors
        y = int(max(z for z in K if z[5:] == "12-31")[:4]) if any(z[5:] == "12-31" for z in K) else 0
        v = [f(K[f"{k}-12-31"]) if f"{k}-12-31" in K else None for k in range(y - 4, y + 1)]
        if None in v: return None
        m = sum(map(abs, v)) / 5; return sum((k - 2) * x for k, x in enumerate(v)) / 10 / m if m else None
    return dict(roa=div(n0, assets), cfoa=div(c0, assets), gm=div(ttm(K, q, gp), r0), sgro=slope(rev), egro=slope(ni), gpa=div(ttm(K, q, gp), assets), lev=div(assets - eq, assets) if assets and eq is not None else None, acc=div(c0 - n0, assets) if c0 is not None and n0 is not None else None,
                evar=st.pstdev(g) if len(g) >= 8 else None, gni=(n0 - n1) / abs(n1) if n0 is not None and n1 else None, grev=div(r0 - r1, r1) if r0 is not None and r1 else None, rep=q)

def limit(code, day): return .2 if code[:3] == "688" or (code[:2] == "30" and day >= "2020-08-24") else .1
def at_limit(P, i, code):
    """Opens or closes at limit-up: you could not have bought."""
    p = P[i - 1][4]; L = limit(code, P[i][0]) - .004
    return P[i][1] / p - 1 >= L or (P[i][4] / p - 1 >= L and P[i][4] >= P[i][2] * .9999)

def main():
    cal = json.loads((ROOT / "market.json").read_text())["stocks"]["600519"]["d"]
    ends = [d for d, n in zip(cal, cal[1:]) if d[:7] != n[:7]] + [cal[-1]]; nxt = dict(zip(cal, cal[1:]))
    with ThreadPoolExecutor(3) as ex: tops = dict(zip(ends, ex.map(lambda d: cached("top-" + d, lambda: top(d)), ends)))
    codes = sorted({r[0] for t in tops.values() for r in t}); print(len(ends), "month-ends,", len(codes), "stocks", flush=True)
    tag = cal[-1]
    def load(c):
        try: return c, cached(f"px-{c}", lambda: prices(c), not fresh_enough(c, tag)), cached(f"acc-{c}", lambda: accounts(c), not fresh_enough(c, tag))
        except Exception as e: print("FAILED", c, e, flush=True); return c, [], []
    def fresh_enough(c, tag):
        p = CACHE / f"px-{c}.json"; return p.exists() and time.strftime("%Y-%m-%d", time.localtime(p.stat().st_mtime)) >= tag
    PX, ACC = {}, {}
    with ThreadPoolExecutor(3) as ex:
        for n, (c, p, a) in enumerate(ex.map(load, codes)):
            PX[c], ACC[c] = p, a
            if n % 100 == 0: print(n, c, len(p), len(a), flush=True)
    IX = fd.get("https://money.finance.sina.com.cn/quotes_service/api/json_v2.php/CN_MarketData.getKLineData?symbol=sh000300&scale=240&ma=no&datalen=2900", "https://finance.sina.com.cn/")
    MK = {b["day"]: math.log(float(b["close"]) / float(a["close"])) for a, b in zip(IX, IX[1:])}                          # CSI 300 daily return
    AT = {c: {r[0]: i for i, r in enumerate(p)} for c, p in PX.items()}; months, dropped = [], 0
    for m, day in enumerate(ends):
        buy = nxt.get(day); sell = nxt.get(ends[m + 1]) if m + 1 < len(ends) else None; rows = []
        for code, name, board, cap, pe, pb, pcf in tops[day]:
            if len(rows) == N: break
            P, A = PX[code], AT[code]; i = A.get(day)
            if i is None:                                              # suspended that day: last bar before it, if recent
                j = max((v for k, v in A.items() if k < day), default=None); i = j if j is not None and (P[j][0] >= f"{day[:4]}-{int(day[5:7]):02d}-01") else None
            if i is None or i < WARM: dropped += 1; continue
            c = [r[4] for r in P]; lr = [math.log(c[k] / c[k - 1]) for k in range(i - 251, i + 1)]; v = [r[5] for r in P]
            mk = [MK.get(P[k][0], 0) for k in range(i - 251, i + 1)]; w = [.5 ** ((251 - k) / 63) for k in range(252)]; W = sum(w)      # beta: 252 days, half-life 63, as in CNE5
            ma, la = sum(a * b for a, b in zip(w, mk)) / W, sum(a * b for a, b in zip(w, lr)) / W
            beta = sum(a * (b - ma) * (c_ - la) for a, b, c_ in zip(w, mk, lr)) / sum(a * (b - ma) ** 2 for a, b in zip(w, mk))
            sd = st.pstdev(lr) * math.sqrt(252); f = facts(ACC[code], day); inv = lambda x: 1 / x if x else None
            x = dict(cap=math.log(cap), ep=inv(pe), bp=inv(pb), roe=div(pb, pe) if pe and pe > 0 else pb / pe if pe and pb and pb > 0 else None,     # ROE = earnings per share / book value per share
                      cfp=inv(pcf), m12=(c[i - 21] / c[i - 252] - 1) / sd if sd else None, m6=(c[i - 21] / c[i - 147] - 1) / sd if sd else None,
                     vol=sd, beta=beta, rev=c[i] / c[i - 20] - 1, turn=(sum(v[i - 19:i + 1]) / 20) / (sum(v[i - 249:i + 1]) / 250), **f)
            ret, block = None, 0
            if buy:
                b = A.get(buy)
                if b is None: block = 1                                # suspended
                elif at_limit(P, b, code): block = 1
                if sell and b is not None:
                    e = next((k for k in range(A.get(sell, len(P)), len(P))), None) if sell in A else next((k for k in range(b, len(P)) if P[k][0] >= sell), None)
                    ret = (P[e][1] if e is not None else P[-1][4]) / P[b][1] - 1
            rows.append([code, name, board, ret, block, x])
        months.append({"d": day, "rows": rows})
    (ROOT / "panel.json").write_text(json.dumps({"months": months}, ensure_ascii=False, separators=(",", ":")))
    print("months", len(months), "rows", sum(len(m["rows"]) for m in months), "too new or no data", dropped, "blocked", sum(r[4] for m in months for r in m["rows"]))
if __name__ == "__main__": main()
