#!/usr/bin/env python3
"""Download real daily bars for the game. Standard library only.

  python3 scripts/fetch_data.py            # everything; about 20 minutes the first time, a few minutes after that
  python3 scripts/fetch_data.py 600519     # chosen symbols
  python3 scripts/fetch_data.py CN ETF     # whole groups: US, CN, ETF

Sources
  US bars            Yahoo Finance chart API, split-adjusted
  China bars         Sina daily bars, unadjusted, scaled proportionally with Sina's split and dividend factors
  2-hour bars        Yahoo 60-minute bars (US), Sina 60-minute bars (China), joined in pairs
  大单 net flow       Sina money-flow history: r0 特大单, r1 大单, r2 小单, r3 散单

Yahoo is not used for China: it misdates ETF unit splits and drops some days.

Writes data/market.json. Bars are columns: d(date) o h l c v, plus f for China:
(特大单 net + 大单 net) / total traded amount, in basis points; null when missing.
"""
import json, re, sys, time, urllib.request, datetime as dt
from pathlib import Path
from zoneinfo import ZoneInfo

START = "2018-01-01"
OUT = Path(__file__).resolve().parent.parent / "data" / "market.json"
UA = {"User-Agent": "Mozilla/5.0"}
NY = ZoneInfo("America/New_York")

US = [("AAPL","Apple","苹果"),("MSFT","Microsoft","微软"),("NVDA","NVIDIA","英伟达"),("TSLA","Tesla","特斯拉"),
 ("AMZN","Amazon","亚马逊"),("META","Meta","Meta"),("GOOGL","Alphabet","谷歌"),("NFLX","Netflix","奈飞"),
 ("AMD","AMD","AMD"),("INTC","Intel","英特尔"),("BA","Boeing","波音"),("DIS","Disney","迪士尼"),
 ("NKE","Nike","耐克"),("JPM","JPMorgan","摩根大通"),("XOM","ExxonMobil","埃克森美孚"),("KO","Coca-Cola","可口可乐"),
 ("PFE","Pfizer","辉瑞"),("COIN","Coinbase","Coinbase"),("PLTR","Palantir","Palantir"),("BABA","Alibaba (US)","阿里巴巴（美股）"),
 ("SBUX","Starbucks","星巴克"),("PYPL","PayPal","PayPal"),("SPY","S&P 500 ETF","标普500 ETF"),("QQQ","Nasdaq-100 ETF","纳指100 ETF")]
CN = [("sh600519","Kweichow Moutai","贵州茅台"),("sz300750","CATL","宁德时代"),("sz002594","BYD","比亚迪"),("sh601318","Ping An Insurance","中国平安"),
 ("sh600036","China Merchants Bank","招商银行"),("sz000858","Wuliangye","五粮液"),("sh601012","LONGi Green Energy","隆基绿能"),("sz300059","East Money","东方财富"),
 ("sh600276","Hengrui Pharma","恒瑞医药"),("sz000333","Midea","美的集团"),("sz002415","Hikvision","海康威视"),("sh603259","WuXi AppTec","药明康德"),
 ("sh601899","Zijin Mining","紫金矿业"),("sh600030","CITIC Securities","中信证券"),("sh688981","SMIC","中芯国际"),("sz002230","iFlytek","科大讯飞"),
 ("sh603288","Haitian Flavouring","海天味业"),("sh600900","Yangtze Power","长江电力"),("sz000725","BOE Technology","京东方A"),("sh601127","Seres","赛力斯"),
 ("sz300274","Sungrow","阳光电源"),("sz002475","Luxshare","立讯精密"),("sz300308","Zhongji Innolight","中际旭创"),("sh600887","Yili","伊利股份"),
 ("sh688256","Cambricon","寒武纪"),("sh688041","Hygon","海光信息"),("sz300502","Eoptolink","新易盛"),("sz300394","TFC Optical","天孚通信"),
 ("sh601138","Foxconn Industrial Internet","工业富联"),("sz002371","NAURA","北方华创"),("sh688012","AMEC","中微公司"),("sh688008","Montage Technology","澜起科技"),
 ("sh688111","Kingsoft Office","金山办公"),("sz000977","Inspur","浪潮信息"),("sz000063","ZTE","中兴通讯"),("sz300476","Victory Giant","胜宏科技"),
 ("sz300033","Hithink RoyalFlush","同花顺"),("sh601398","ICBC","工商银行"),("sh601988","Bank of China","中国银行"),("sh600941","China Mobile","中国移动"),
 ("sh601857","PetroChina","中国石油"),("sh600028","Sinopec","中国石化"),("sh601088","China Shenhua","中国神华"),("sh600406","NARI Technology","国电南瑞"),
 ("sz300124","Inovance","汇川技术"),("sz002050","Sanhua","三花智控"),("sh601689","Tuopu","拓普集团"),("sh600150","CSSC","中国船舶"),
 ("sh601766","CRRC","中国中车"),("sz300760","Mindray","迈瑞医疗"),("sh600309","Wanhua Chemical","万华化学"),("sh600111","Northern Rare Earth","北方稀土"),
 ("sh603993","CMOC","洛阳钼业"),("sz000651","Gree","格力电器"),("sz002714","Muyuan","牧原股份"),("sh601888","China Tourism Group Duty Free","中国中免")]
# One fund per industry, the actively traded one where several track the same theme. Last field is the group.
ETF = [("sh512480","Semiconductors","半导体ETF","tech"),("sh515880","Telecom equipment","通信ETF","tech"),("sz159819","Artificial intelligence","人工智能ETF","tech"),
 ("sz159998","Computing","计算机ETF","tech"),("sh515230","Software","软件ETF","tech"),("sz159732","Consumer electronics","消费电子ETF","tech"),
 ("sz159869","Video games","游戏ETF","tech"),("sh512980","Media","传媒ETF","tech"),
 ("sh512010","Pharma","医药ETF","health"),("sz159992","Innovative drugs","创新药ETF","health"),("sh512170","Medical services","医疗ETF","health"),
 ("sz159883","Medical devices","医疗器械ETF","health"),("sh560080","Chinese medicine","中药ETF","health"),
 ("sh512690","Liquor","酒ETF","cons"),("sh515170","Food and drink","食品饮料ETF","cons"),("sz159928","Consumer staples","消费ETF","cons"),
 ("sz159996","Home appliances","家电ETF","cons"),("sz159766","Tourism","旅游ETF","cons"),("sz159865","Livestock","养殖ETF","cons"),("sz159825","Agriculture","农业ETF","cons"),
 ("sh512800","Banks","银行ETF","fin"),("sh512880","Brokers","证券ETF","fin"),("sh512070","Insurance and brokers","证券保险ETF","fin"),("sh512200","Real estate","房地产ETF","fin"),
 ("sh515790","Solar","光伏ETF","energy"),("sz159755","Batteries","电池ETF","energy"),("sh515030","Electric vehicles","新能源车ETF","energy"),("sz159611","Power utilities","电力ETF","energy"),
 ("sz159326","Grid equipment","电网设备ETF","energy"),("sh515220","Coal","煤炭ETF","energy"),("sh561360","Oil","石油ETF","energy"),
 ("sh512400","Nonferrous metals","有色金属ETF","mat"),("sh517520","Gold miners","黄金股ETF","mat"),("sh516780","Rare earths","稀土ETF","mat"),
 ("sh515210","Steel","钢铁ETF","mat"),("sz159870","Chemicals","化工ETF","mat"),("sz159745","Building materials","建材ETF","mat"),
 ("sh512660","Defence","军工ETF","ind"),("sz159227","Aerospace","航空航天ETF","ind"),("sz159206","Satellites","卫星ETF","ind"),("sh562500","Robotics","机器人ETF","ind"),
 ("sz159667","Machine tools","工业母机ETF","ind"),("sh516110","Cars","汽车ETF","ind"),("sh516970","Infrastructure","基建ETF","ind"),
 ("sz159666","Transport","交通运输ETF","ind"),("sh512580","Environment","环保ETF","ind")]

def text(url, referer=None, tries=6):
    h = dict(UA)
    if referer: h["Referer"] = referer
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=25) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            if i == tries - 1: raise
            time.sleep(1.5 * (i + 1))

def get(url, referer=None): return json.loads(text(url, referer))

def sig(x): return float(f"{x:.5g}")

def yahoo(sym):
    """Split-adjusted bars."""
    p1 = int(dt.datetime.fromisoformat(START + "T00:00:00+00:00").timestamp())
    r = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}?period1={p1}&period2={int(time.time())}&interval=1d")["chart"]["result"][0]
    q = r["indicators"]["quote"][0]; off = r["meta"]["gmtoffset"]
    rows = []
    for i, t in enumerate(r["timestamp"]):
        b = [q[k][i] for k in ("open", "high", "low", "close", "volume")]
        if b[3] is None and i == len(r["timestamp"]) - 1 and b[1] and r["meta"].get("regularMarketTime", 0) >= t: b[3] = min(b[1], max(b[2], r["meta"]["regularMarketPrice"]))   # newest close not in the table yet
        if None in b or b[4] == 0: continue
        rows.append([dt.datetime.fromtimestamp(t + off, dt.timezone.utc).strftime("%Y-%m-%d")] + b)
    now = dt.datetime.now(dt.timezone(dt.timedelta(seconds=off)))
    cut = now.strftime("%Y-%m-%d")
    return [r for r in rows if r[0] < cut or (r[0] == cut and now.hour >= 17)]   # drop an unfinished session

def us(sym, old=None): return yahoo(sym), None

def two_hour(mkt, sym, s):
    """2-hour bars, put on the same adjusted scale as the daily close. China has 2 a day since August 2022; the US has 4 (the last is the final half hour) since early 2024."""
    days = {}
    if mkt == "US":
        r = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}?range=730d&interval=60m")["chart"]["result"][0]; q = r["indicators"]["quote"][0]; off = r["meta"]["gmtoffset"]
        for i, t in enumerate(r["timestamp"]):
            b = [q[k][i] for k in ("open", "high", "low", "close", "volume")]; w = dt.datetime.fromtimestamp(t, NY)
            if None in b or not (9 <= w.hour < 16) or w.minute != 30: continue
            days.setdefault(w.strftime("%Y-%m-%d"), {}).setdefault((w.hour - 9) // 2, []).append(b)
    else:
        for x in get(f"https://money.finance.sina.com.cn/quotes_service/api/json_v2.php/CN_MarketData.getKLineData?symbol={sym}&scale=60&ma=no&datalen=5000", "https://finance.sina.com.cn/"):
            d, h = x["day"].split(" "); days.setdefault(d, {}).setdefault(0 if h < "12" else 1, []).append([float(x[k]) for k in ("open", "high", "low", "close", "volume")])
    at = {d: i for i, d in enumerate(s["d"])}; out = {k: [] for k in "iohlcv"}; full = 4 if mkt == "US" else 2
    for d in sorted(days):
        p = days[d]
        if d not in at or (mkt != "US" and len(p) < full): continue
        i = at[d]; m = s["c"][i] / p[max(p)][-1][3]
        if mkt == "US" and abs(m - 1) < .02: m = 1            # the closing auction prints after the last hourly bar
        for k in sorted(p):
            b = p[k]; v = sum(x[4] for x in b); out["i"].append(i); hi = max(x[1] for x in b) * m; lo = min(x[2] for x in b) * m
            for key, val in (("o", b[0][0] * m), ("h", hi), ("l", lo), ("c", b[-1][3] * m)): out[key].append(sig(val))
            out["v"].append(int(float(f"{v:.4g}")))
    return out if len(out["i"]) > 60 else None

def sina(sym, start=None, bars=2300):
    """Unadjusted bars times a running factor. Volume moves the other way, so a split does not look like a volume spike.
    Stocks carry one factor f. Funds carry s (units per old unit) and u (cash still to be paid out, per adjusted unit)."""
    ref = "https://finance.sina.com.cn/"
    raw = get(f"https://money.finance.sina.com.cn/quotes_service/api/json_v2.php/CN_MarketData.getKLineData?symbol={sym}&scale=240&ma=no&datalen={bars}", ref)
    fac = json.loads(re.search(r"\{.*?\]\s*\}", text(f"https://finance.sina.com.cn/realstock/company/{sym}/qfq.js", ref), re.S)[0])["data"]
    fac = sorted(({"d": x["d"], "k": float(x.get("s") or x["f"]), "u": float(x.get("u") or 0)} for x in fac), key=lambda x: x["d"])
    cash, rows = 1.0, []
    now = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))); today = now.strftime("%Y-%m-%d")
    j = len(fac) - 1
    for b in reversed(raw):
        d, v = b["day"], float(b["volume"])
        while j > 0 and d < fac[j]["d"]:                          # stepping back over an ex-date
            paid = fac[j - 1]["u"] - fac[j]["u"]; p = float(b["close"]) / fac[j - 1]["k"]
            cash *= (p - paid) / p if paid > 0 else 1; j -= 1
        if d < (start or START) or v <= 0 or (d == today and now.hour < 17): continue
        m = cash / fac[j]["k"]
        rows.append([d] + [float(b[x]) * m for x in ("open", "high", "low", "close")] + [v * fac[j]["k"]])
    return rows[::-1]

def cn(sym, old=None):
    # Proportional scaling on purpose: the usual 前复权 subtracts dividends as fixed amounts, which bends old daily returns
    # past the 10% limit and can even push prices below zero.
    rows = {r[0]: r for r in sina(sym)}
    flow, page = dict(old or {}), 1
    while True:
        j = get("https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/MoneyFlow.ssl_qsfx_lscjfb"
                f"?page={page}&num=100&sort=opendate&asc=0&daima={sym}", "https://vip.stock.finance.sina.com.cn/")
        if not j: break
        for x in j:
            tot = sum(float(x[k] or 0) for k in ("r0", "r1", "r2", "r3"))
            if tot > 0: flow[x["opendate"]] = round((float(x["r0_net"]) + float(x["r1_net"])) / tot * 1e4)
        if j[-1]["opendate"] < START or (old and min(x["opendate"] for x in j) < max(old)): break   # only new days are missing
        page += 1; time.sleep(.35)
    return [rows[k] for k in sorted(rows)], flow

def main():
    only = set(sys.argv[1:])
    data = json.loads(OUT.read_text()) if OUT.exists() else {"stocks": {}}
    for mkt, lst, fn in (("US", US, us), ("ETF", ETF, cn), ("CN", CN, cn)):
        for sym, en, zh, *grp in lst:
            code = sym if mkt == "US" else sym[2:]
            if only and code not in only and mkt not in only: continue
            was = data["stocks"].get(code, {}); old = {d: f for d, f in zip(was.get("d", []), was.get("f", [])) if f is not None}
            try: rows, flow = fn(sym, old)
            except Exception as e: print("FAILED", code, e); continue
            bad = [r[0] for r in rows if not (r[3] > 0 and r[3] <= min(r[1], r[4]) * 1.0001 and r[2] >= max(r[1], r[4]) * .9999)]
            rows = [r for r in rows if r[0] not in set(bad)]
            s = {"m": mkt, "k": code, "en": en, "zh": zh, "d": [r[0] for r in rows]}
            if grp: s["g"] = grp[0]
            for k, i in (("o", 1), ("h", 2), ("l", 3), ("c", 4)): s[k] = [sig(r[i]) for r in rows]
            s["v"] = [int(float(f"{r[5]:.4g}")) for r in rows]
            if flow is not None: s["f"] = [flow.get(r[0]) for r in rows]
            try: h2 = two_hour(mkt, sym, s)
            except Exception as e: print("no 2-hour bars", code, e); h2 = was.get("h2")
            if h2: s["h2"] = h2
            data["stocks"][code] = s
            miss = sum(x is None for x in s["f"]) if flow is not None else "-"
            print(f"{code:7}{len(rows):6} bars {s['d'][0]}..{s['d'][-1]}  flow missing {miss}  2-hour {len(h2['i']) if h2 else 0} from {s['d'][h2['i'][0]] if h2 else '-'}  dropped {len(bad)}", flush=True)
            data["fetched"] = dt.date.today().isoformat()
            OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
if __name__ == "__main__": main()
