"""ksw.dev live feed.

Every couple of minutes, read the lab's Prometheus and the Flight Wall API on the
home network, keep only public-safe numbers, and write /live/live.json. nginx serves
that file at https://ksw.dev/live.json. Nothing in the lab is exposed: this job pulls,
the internet only ever sees the finished file.

Env:
  PROM_URL        Prometheus base URL (empty = off)
  JOB_LABELS      job=Public name pairs, comma separated, e.g. "caddy=Gateway,authentik=SSO"
                  Only jobs listed here are published, under the public name.
  PARKED          job=count pairs for machines that are off on purpose, e.g. "idrac=1". Not used with PARKED_HOSTS.
  HOST_JOB        the job whose targets are the rack's servers (default idrac). Its targets are
                  published as a plain list of on, off, parked or unknown, in a fixed order, with no names.
  HOST_POWER      the metric of HOST_JOB that is 1 while a server is on (default idrac_system_power_on).
                  A management card also answers when its server is off, so `up` can't tell. Without
                  this metric, nothing is said about how many servers are on.
  PARKED_HOSTS    comma list of targets of HOST_JOB that are off on purpose (optional). With it, only these
                  count as parked, so another server that is off is down. Without it, nobody knows which
                  one is parked, and the list of servers is not published.
  FLIGHTWALL_URL  Flight Wall base URL (empty = off). Uses GET /api/bot/now.
  ATTACKS_URL     attackfeed public copy, .../public/attacks.json (empty = off). Written to
                  /live/attacks.json after a strict allowlist check (country, kind, counts only).
  DETECT_URL      raskal-detect public copy, .../public/detections.json (empty = off). Written to
                  /live/detections.json after a strict allowlist check. Hit counts only for honeypot rules.
  INTERVAL        seconds between runs (default 120)
  OUT             output file (default /live/live.json)
"""
import json
import os
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request

PROM = os.environ.get("PROM_URL", "").rstrip("/")
FW = os.environ.get("FLIGHTWALL_URL", "").rstrip("/")
ATTACKS = os.environ.get("ATTACKS_URL", "").strip()
DETECT = os.environ.get("DETECT_URL", "").strip()
OUT = os.environ.get("OUT", "/live/live.json")
OUT_ATTACKS = os.path.join(os.path.dirname(OUT) or ".", "attacks.json")
OUT_DETECT = os.path.join(os.path.dirname(OUT) or ".", "detections.json")
INTERVAL = max(30, int(os.environ.get("INTERVAL", "120")))
HOST_JOB = os.environ.get("HOST_JOB", "idrac").strip()
HOST_POWER = os.environ.get("HOST_POWER", "idrac_system_power_on").strip()
PARKED_HOSTS = {h.strip() for h in os.environ.get("PARKED_HOSTS", "").split(",") if h.strip()}


def pairs(name):
    out = {}
    for pair in os.environ.get(name, "").split(","):
        if "=" in pair:
            key, value = pair.split("=", 1)
            if key.strip() and value.strip():
                out[key.strip()] = value.strip()
    return out


LABELS = pairs("JOB_LABELS")
PARKED = {job: int(n) for job, n in pairs("PARKED").items() if n.isdigit()}


def get(url, timeout=5, most=8_000_000):
    req = urllib.request.Request(url, headers={"User-Agent": "ksw-feed/1"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        body = r.read(most + 1)
    if len(body) > most:   # the container has 64 MB
        raise ValueError("the answer is too large")
    return json.loads(body.decode("utf-8", "replace"))


def ask(query):
    return get(PROM + "/api/v1/query?" + urllib.parse.urlencode({"query": query}))["data"]["result"]


def prom(query):
    return {r["metric"].get("job", ""): float(r["value"][1]) for r in ask(query)}


def state(on, of, parked):
    """Off on purpose, off, and nobody answered are three different things."""
    if not of:
        return "nodata"
    if on == of:
        return "up"
    return "parked" if of - on <= parked else "down"


def lab():
    if not PROM or not LABELS:
        return None
    on, of = prom("sum by (job) (up)"), prom("count by (job) (up)")
    day = prom("avg by (job) (avg_over_time(up[24h]))")
    rack = hosts() if HOST_JOB in LABELS and of.get(HOST_JOB) else None
    services = []
    for job, name in LABELS.items():
        n, m = int(on.get(job, 0)), int(of.get(job, 0))
        if job == HOST_JOB and m:
            services.append(servers(name, rack, m, n, day.get(job)))
            continue
        off = PARKED.get(job, 0)
        s = state(n, m, off)
        services.append({"name": name, "up": s in ("up", "parked"), "state": s, "on": n, "of": m,
                         "parked": min(m - n, off),
                         "uptime24": round(day[job] * 100, 2) if job in day else None})
    out = {"services": services, "up": sum(s["up"] for s in services), "total": len(services)}
    if rack and PARKED_HOSTS:   # without the names nobody knows which one is parked
        out["hosts"] = rack
    return out


def servers(name, rack, of, answers, day):
    """The rack's servers as one line. Counted by their power, not by their management cards."""
    if not rack:
        return {"name": name, "up": answers == of, "uptime24": round(day * 100, 2) if day is not None else None}
    on, unknown = rack.count("on"), rack.count("unknown")
    # A name beats a number. A number can't tell the parked server from one that just failed.
    parked = rack.count("parked") if PARKED_HOSTS else min(rack.count("off"), PARKED.get(HOST_JOB, 0))
    # A card that doesn't answer is no outage: nobody knows if its server is on.
    s = "nodata" if unknown == of else "down" if on + parked + unknown < of else "unknown" if unknown else state(on, of, parked)
    return {"name": name, "up": s in ("up", "parked"), "state": s, "on": on, "of": of, "parked": parked,
            "unknown": unknown, "uptime24": power_day()}


def power_day():
    """The share of the last 24 hours that the servers were on, for all of them together."""
    job = '{job="%s"}[24h]' % HOST_JOB
    rows = ask("sum(sum_over_time(%s%s)) / sum(count_over_time(up%s))" % (HOST_POWER, job, job))
    return round(min(1.0, float(rows[0]["value"][1])) * 100, 2) if rows else None


def hosts():
    """The rack's servers as a list of on, off, parked or unknown. The order is fixed, the names stay here.
    Unknown: its card doesn't answer. For a parked one that is part of the plan, as it may be unplugged."""
    power = {r["metric"].get("instance", ""): float(r["value"][1]) for r in ask('%s{job="%s"}' % (HOST_POWER, HOST_JOB))}
    if not power:
        return None
    names = sorted(r["metric"].get("instance", "") for r in ask('up{job="%s"}' % HOST_JOB))
    return ["on" if power.get(name) == 1.0 else "parked" if name in PARKED_HOSTS else "off" if name in power else "unknown"
            for name in names[:16]]


def alt_band(alt):
    # Rounded so it reads like a fact, not a track.
    try:
        return int(round(float(alt) / 1000.0)) * 1000
    except (TypeError, ValueError):
        return None


def flights():
    if not FW:
        return None
    d = get(FW + "/api/bot/now")
    today = d.get("today") or {}
    sign = d.get("on_sign") or {}
    out = {
        "in_range": int(d.get("aircraft") or 0),
        "heard_today": int(today.get("heard") or 0),
        "farthest_nm": int(today["far_nm"]) if today.get("far_nm") else None,
        # Only the type and a rounded altitude. No callsign, position, or distance. Nothing says if the board is on, as it is off when nobody is home.
        "on_board": {"type": sign.get("type_name") or sign.get("type"), "alt_ft": alt_band(sign.get("alt"))}
        if sign and (sign.get("type_name") or sign.get("type")) else None,
    }
    return out


KINDS = {"ssh", "web", "smb", "ics", "other"}
CC = re.compile(r"^[A-Z]{2}$")
NAME = re.compile(r"^[\w .,'()&-]{1,48}$")
HP = re.compile(r"^[a-z0-9_.-]{1,30}$")
PW = re.compile(r"^[\x21-\x7e]{1,24}$")
PW_BAD = re.compile(r"[@/:<>]")
TECHNIQUE = re.compile(r"^T\d{4}(\.\d{3})?$")


def num(v, lo=0, hi=10**9):
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    return f if lo <= f <= hi else None


def techniques(d):
    """ATT&CK IDs with a count and the hour of the last one. Anything else is dropped."""
    if not isinstance(d, dict) or not isinstance(d.get("seen"), dict):
        return None
    seen = {}
    for tid, v in list(d["seen"].items())[:120]:
        if TECHNIQUE.match(str(tid)) and isinstance(v, list) and len(v) == 2 and num(v[0], 1) and num(v[1], 1, 10**11):
            seen[tid] = [int(v[0]), int(v[1]) // 3600 * 3600]
    return {"seen": seen}


def hourly(rows):
    """24 hours of counts per attack type, oldest first."""
    if not isinstance(rows, list) or len(rows) != 24 or not all(isinstance(r, dict) for r in rows):
        return None
    return [{k: int(v) for k, v in r.items() if k in KINDS and num(v, 1)} for r in rows]


def attacks():
    """Honeypot map data. attackfeed already strips addresses; this is a second, strict filter
    so that only country codes, attack kinds, times and counts can ever reach the internet."""
    if not ATTACKS:
        return None
    d = get(ATTACKS, timeout=8)
    events = []
    for e in (d.get("events") or [])[:600]:
        cc, kind = str(e.get("cc", "")), str(e.get("kind", ""))
        t, lat, lon = num(e.get("t"), 0, 10**11), num(e.get("lat"), -90, 90), num(e.get("lon"), -180, 180)
        if CC.match(cc) and kind in KINDS and t and lat is not None and lon is not None:
            events.append({"t": int(t), "cc": cc, "kind": kind, "lat": round(lat, 2), "lon": round(lon, 2)})
    day = d.get("last_24h") or {}
    countries = [[c[0], c[1], int(c[2])] for c in (day.get("countries") or [])[:60]
                 if len(c) == 3 and CC.match(str(c[0])) and NAME.match(str(c[1])) and num(c[2]) is not None]
    kinds = {k: int(v) for k, v in (day.get("kinds") or {}).items() if k in KINDS and num(v) is not None}
    hps = [[h[0], int(h[1])] for h in (day.get("honeypots") or [])[:8]
           if len(h) == 2 and HP.match(str(h[0])) and num(h[1]) is not None]
    pws = [[str(p[0]), int(p[1])] for p in (d.get("top_passwords_7d") or [])[:50]
           if len(p) == 2 and PW.match(str(p[0])) and not PW_BAD.search(str(p[0])) and num(p[1]) is not None]
    fam = d.get("sample_family")
    return {
        "generated": int(num(d.get("generated"), 0, 10**11) or time.time()),
        "delay_s": int(num(d.get("delay_s"), 0, 86400) or 300),
        "events": events,
        "attacks_24h": int(num(day.get("attacks")) or 0),
        "sources_24h": int(num(day.get("sources")) or 0),
        "countries": countries,
        "kinds": kinds,
        "honeypots": hps,
        "top_passwords_7d": pws,
        "techniques_24h": techniques(d.get("techniques_24h")),
        "hourly_24h": hourly(d.get("hourly_24h")),
        "sample_family": fam if isinstance(fam, str) and NAME.match(fam) else None,
        "attribution": "IP geolocation by DB-IP (db-ip.com), CC BY 4.0. Map: Natural Earth.",
    }


LEVELS = {"critical", "high", "medium", "low", "informational"}
STATES = {"passing", "failing", "offline"}
SOURCES = {"honeypot", "servers", "gateway"}
UUID = re.compile(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}")
RULE_TECHNIQUE = re.compile(r"T[0-9]{4}(\.[0-9]{3})?")
VERSION = re.compile(r"[0-9]{1,2}(\.[0-9]{1,3}){1,3}")
# rc.local is a file and not a host. What must never leave the network, wherever it is in a text. tests/leaks.mjs has the same list for the repository.
PRIVATE = re.compile(
    r"(?<![0-9])(?:0*10(?:\.[0-9]{1,3}){3}|0*192\.0*168(?:\.[0-9]{1,3}){2}|0*172\.0*(?:1[6-9]|2[0-9]|3[01])(?:\.[0-9]{1,3}){2}"
    r"|0*100\.0*(?:6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])(?:\.[0-9]{1,3}){2}|0*169\.0*254(?:\.[0-9]{1,3}){2})(?![0-9])"
    r"|(?<![0-9a-f:])(?:f[cd][0-9a-f]{2}|fe[89ab][0-9a-f]):[0-9a-f:]*"
    r"|\bvlan[ _-]?[0-9]+"
    r"|\b(?!rc\.local\b)[a-z0-9][\w-]*\.(?:lan|local|internal|intranet|home\.arpa)\b"
    r"|-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_\w{20,}|\bgithub_pat_\w{20,}|\bAKIA[0-9A-Z]{16}\b|discord(?:app)?\.com/api/webhooks", re.I)


def whole(v, lo=0, hi=10**9):
    """A real whole number. True, "5" and 5.0 are not."""
    return v if type(v) is int and lo <= v <= hi else None


def words(v, most, lines=False):
    """A text that may go out as it is, or nothing. It is never cut or repaired: a text with something wrong in it stays here."""
    if not isinstance(v, str) or not v.strip() or len(v) > most:
        return None
    # Every category that starts with C is a control, a hidden or a direction character. Zl and Zp are other kinds of new line.
    if any((unicodedata.category(c)[0] == "C" or unicodedata.category(c) in ("Zl", "Zp")) and not (lines and c == "\n") for c in v):
        return None
    return None if PRIVATE.search(unicodedata.normalize("NFKC", v)) else v


def rule(r):
    """One detection rule, built from nothing, or nothing if a part that it needs is wrong."""
    if not isinstance(r, dict):
        return None
    rid, title, what, many = r.get("id"), words(r.get("title"), 90), words(r.get("what"), 300), whole(r.get("tests"), 0, 999)
    level, source, state = (r.get(k) if isinstance(r.get(k), str) else "" for k in ("level", "source", "state"))
    tids = r.get("techniques")
    if not (isinstance(rid, str) and UUID.fullmatch(rid) and title and what and many is not None
            and level in LEVELS and source in SOURCES and state in STATES and isinstance(tids, list)):
        return None
    out = {"id": rid, "title": title, "level": level, "source": source, "what": what, "blind": words(r.get("blind"), 300),
           "techniques": list(dict.fromkeys(t for t in tids[:20] if isinstance(t, str) and RULE_TECHNIQUE.fullmatch(t))),
           "logic": words(r.get("logic"), 1500, True), "sample": words(r.get("sample"), 600, True),
           "tests": many, "state": state, "hits_24h": None, "hits_30d": None, "last_hit": None}
    if source == "honeypot":   # what fires on a real server is nobody's business
        last = whole(r.get("last_hit"), 1, int(time.time()) + 3600)
        out.update(hits_24h=whole(r.get("hits_24h")), hits_30d=whole(r.get("hits_30d")), last_hit=last // 3600 * 3600 if last else None)
    return out


def detections(d=None):
    """My detection rules. raskal-detect makes them public-safe; this is a second, strict filter."""
    d = d or get(DETECT, timeout=8, most=2_000_000)
    if not isinstance(d, dict) or whole(d.get("schema")) != 1 or not isinstance(d.get("rules"), list):
        raise ValueError("not schema 1")
    rules = {}
    for r in map(rule, d["rules"][:200]):
        if r:
            rules.setdefault(r["id"], r)
    if not rules:   # an empty list is a fault, so the last good file stays
        raise ValueError("no rules")
    rules, run, now = list(rules.values()), d.get("last_run"), int(time.time())
    if isinstance(run, dict):
        run = {"t": whole(run.get("t"), 1, now + 300), "live": run.get("live"), **{k: whole(run.get(k), 0, 99999) for k in ("passed", "failed", "drift")}}
    if not isinstance(run, dict) or None in run.values() or not isinstance(run["live"], bool):
        run = None
    wazuh, told = d.get("wazuh"), d.get("summary")
    # One test can belong to several rules or to none (a line that must stay quiet), so only the source knows how many there are.
    tests = whole(told.get("tests"), 1, 99999) if isinstance(told, dict) else None
    return {
        "schema": 1,
        "generated": whole(d.get("generated"), 1, now + 300) or now,
        "wazuh": wazuh if isinstance(wazuh, str) and VERSION.fullmatch(wazuh) else None,
        # The other two are counted here, so they always fit the list.
        "summary": {"rules": len(rules), "tests": tests or sum(r["tests"] for r in rules), "techniques": len({t for r in rules for t in r["techniques"]})},
        "last_run": run,
        "rules": rules,
    }


def write(doc, out=OUT):
    tmp = out + ".tmp"
    with open(tmp, "w") as fh:
        json.dump(doc, fh, separators=(",", ":"))
    os.replace(tmp, out)


def main():
    last = {"lab": None, "flights": None}
    while True:
        doc = {"updated": int(time.time())}
        for key, fn in (("lab", lab), ("flights", flights)):
            try:
                last[key] = fn()
                doc[key] = last[key]
            except Exception as e:  # source down: keep the last good value, mark it stale
                print(key, "failed:", type(e).__name__, flush=True)
                doc[key] = dict(last[key], stale=True) if last[key] else None
        try:
            write(doc)
        except OSError as e:
            print("write failed:", e, flush=True)
        if ATTACKS:
            try:
                a = attacks()
                doc["attacks"] = {"attacks_24h": a["attacks_24h"], "countries_24h": len(a["countries"])}
                write(a, OUT_ATTACKS)
                write(doc)
            except Exception as e:  # attackfeed down: keep the last file, the page shows its age
                print("attacks failed:", type(e).__name__, flush=True)
        if DETECT:
            try:
                write(detections(), OUT_DETECT)
            except Exception as e:  # keep the last good file, the page shows the age of the last test run
                print("detections failed:", type(e).__name__, flush=True)
        time.sleep(INTERVAL)


if __name__ == "__main__":
    if sys.argv[1:2] == ["--filter"]:   # the same check for the copy in the repository: feed.py --filter export.json > lib/detections.json
        with open(sys.argv[2]) as fh:
            print(json.dumps(detections(json.load(fh)), indent=1, ensure_ascii=False))
    else:
        main()
