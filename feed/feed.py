"""ksw.dev live feed.

Every couple of minutes, read the lab's Prometheus and the Flight Wall API on the
home network, keep only public-safe numbers, and write /live/live.json. nginx serves
that file at https://ksw.dev/live.json. Nothing in the lab is exposed: this job pulls,
the internet only ever sees the finished file.

Env:
  PROM_URL        Prometheus base URL, e.g. http://host.docker.internal:9090 (empty = off)
  JOB_LABELS      job=Public name pairs, comma separated, e.g. "caddy=Gateway,authentik=SSO"
                  Only jobs listed here are published, under the public name.
  FLIGHTWALL_URL  Flight Wall base URL (empty = off). Uses GET /api/bot/now.
  ATTACKS_URL     attackfeed public copy (empty = off), e.g.
                  http://192.168.88.20:8094/public/attacks.json. Written to /live/attacks.json
                  after a strict allowlist check (country, kind, counts only).
  INTERVAL        seconds between runs (default 120)
  OUT             output file (default /live/live.json)
"""
import json
import os
import re
import time
import urllib.parse
import urllib.request

PROM = os.environ.get("PROM_URL", "").rstrip("/")
FW = os.environ.get("FLIGHTWALL_URL", "").rstrip("/")
ATTACKS = os.environ.get("ATTACKS_URL", "").strip()
OUT = os.environ.get("OUT", "/live/live.json")
OUT_ATTACKS = os.path.join(os.path.dirname(OUT) or ".", "attacks.json")
INTERVAL = max(30, int(os.environ.get("INTERVAL", "120")))
LABELS = {}
for pair in os.environ.get("JOB_LABELS", "").split(","):
    if "=" in pair:
        job, name = pair.split("=", 1)
        if job.strip() and name.strip():
            LABELS[job.strip()] = name.strip()


def get(url, timeout=5):
    req = urllib.request.Request(url, headers={"User-Agent": "ksw-feed/1"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def prom(query):
    data = get(PROM + "/api/v1/query?" + urllib.parse.urlencode({"query": query}))
    return {r["metric"].get("job", ""): float(r["value"][1]) for r in data["data"]["result"]}


def lab():
    if not PROM or not LABELS:
        return None
    # A job is up only if every target in it is up.
    up = prom("min by (job) (up)")
    day = prom("avg by (job) (avg_over_time(up[24h]))")
    services = [{"name": name, "up": up.get(job) == 1.0, "uptime24": round(day[job] * 100, 2) if job in day else None}
                for job, name in LABELS.items() if job in up]
    return {"services": services, "up": sum(s["up"] for s in services), "total": len(services)}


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
        "board_on": bool(d.get("active")),
        # Only the type and a rounded altitude. No callsign, position, or distance.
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
        time.sleep(INTERVAL)


if __name__ == "__main__":
    main()
