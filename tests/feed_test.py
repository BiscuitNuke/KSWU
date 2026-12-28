"""Checks for feed/feed.py: python3 tests/feed_test.py. A fake Prometheus answers, so nothing in the lab is needed."""
import importlib.util
import json
import os
import pathlib

os.environ.update(PROM_URL="http://prom.test", JOB_LABELS="idrac=PowerEdge hosts,node=Servers,snmp=Core switch,web=Web checks",
                  PARKED="idrac=1", PARKED_HOSTS="host-c")
spec = importlib.util.spec_from_file_location("feed", pathlib.Path(__file__).parent.parent / "feed" / "feed.py")
feed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(feed)
# The management card of a server also answers when the server is off. POWER is the server itself.
POWER = {"host-a": 1, "host-b": 1, "host-c": 0, "host-d": 1}
UP = {"idrac": {"host-a": 1, "host-b": 1, "host-c": 1, "host-d": 1}, "node": {"n1": 1, "n2": 0}, "web": {"w": 1}}


def ask(query):
    if "sum_over_time" in query:
        return [{"metric": {}, "value": [0, "0.75"]}] if POWER else []
    if query.startswith("idrac_system_power_on{"):
        return [{"metric": {"instance": i}, "value": [0, str(v)]} for i, v in POWER.items() if UP["idrac"][i]]
    if query.startswith("up{"):
        return [{"metric": {"instance": i}, "value": [0, str(v)]} for i, v in reversed(list(UP["idrac"].items()))]
    pick = sum if query.startswith("sum") else len if query.startswith("count") else lambda v: sum(v) / len(v)
    return [{"metric": {"job": j}, "value": [0, str(pick(list(t.values())))]} for j, t in UP.items()]


feed.ask = ask
lab = feed.lab()
got = {s["name"]: s["state"] for s in lab["services"]}
assert got == {"PowerEdge hosts": "parked", "Servers": "down", "Core switch": "nodata", "Web checks": "up"}, got
assert lab["hosts"] == ["on", "on", "parked", "on"], lab["hosts"]
assert (lab["services"][0]["on"], lab["services"][0]["uptime24"]) == (3, 75.0), lab["services"][0]
POWER["host-a"] = 0
lab = feed.lab()
assert lab["services"][0]["state"] == "down" and lab["hosts"] == ["off", "on", "parked", "on"], lab
assert not any(secret in json.dumps(lab) for secret in ("host-a", "host-c", "idrac", "prom.test")), "a private name got out"
# The parked one runs and a real one is off: that is an outage, not a plan.
POWER.update({"host-a": 1, "host-b": 0, "host-c": 1})
lab = feed.lab()
assert lab["services"][0]["state"] == "down" and lab["services"][0]["parked"] == 0 and lab["hosts"] == ["on", "off", "on", "on"], lab
# A card that doesn't answer is not a server that is down. The parked one may be unplugged.
POWER.update({"host-b": 1, "host-c": 0})
UP["idrac"].update({"host-b": 0, "host-c": 0})
lab = feed.lab()
assert lab["hosts"] == ["on", "unknown", "parked", "on"] and lab["services"][0]["state"] == "unknown" and not lab["services"][0]["up"], lab
UP["idrac"].update({"host-b": 1, "host-c": 1})
# Without the names there is only a number, so there is no list of servers. No job but the rack has a parked machine.
feed.PARKED_HOSTS = set()
lab = feed.lab()
assert "hosts" not in lab and [s["state"] for s in lab["services"][:2]] == ["parked", "down"], lab
# Without the metric for the power there is no word about how many are on.
saved, POWER = POWER, {}
lab = feed.lab()
assert "hosts" not in lab and not {"on", "of", "state"} & set(lab["services"][0]), lab
POWER = saved
compose = (pathlib.Path(__file__).parent.parent / "deploy" / "compose.yaml").read_text()
assert '"${KSWU_PARKED:-idrac=1}"' in compose, "compose.yaml counts another job as parked"
print("ok   feed")

# The detection rules. The source is my own service, and it still gets no trust here.
import contextlib
import io
import tempfile
import time

now = int(time.time())
ID = "3f0c8a52-6a1d-4b7e-9f55-0a1b2c3d4e%02x"


def good(n=0, **more):
    return {"id": ID % n, "title": "Cron job from the fake shell", "level": "high", "source": "honeypot", "what": "Someone adds a cron job.",
            "blind": "A cron job that a script adds.", "techniques": ["T1053.003"], "logic": "selection:\n  process.command_line|contains: crontab\ncondition: selection",
            "sample": '{"eventid":"cowrie.command.input","src_ip":"198.51.100.7","input":"crontab -l"}', "tests": 3, "state": "passing",
            "hits_24h": 4, "hits_30d": 90, "last_hit": now - 5000, **more}


def doc(*rules, **more):
    return {"schema": 1, "generated": now - 60, "wazuh": "5.0.0", "summary": {"rules": 999, "tests": 999, "techniques": 999}, "rules": list(rules),
            "last_run": {"t": now - 4000, "passed": 3, "failed": 0, "live": True, "drift": 0}, **more}


def run(d):
    feed.get = lambda *a, **k: d
    return feed.detections()


def refused(d):
    try:
        run(d)
    except Exception:
        return True
    return False


out = run(doc(good(), good(1, source="servers", tests=2, techniques=["T1105", "T1105"])))
assert out["summary"] == {"rules": 2, "tests": 999, "techniques": 2}, out["summary"]
for odd in (None, [], {"tests": "9"}, {"tests": True}, {"tests": 0}, {"tests": 10**9}):
    assert run(doc(good(), summary=odd))["summary"]["tests"] == 3, odd
assert out["rules"][0]["hits_24h"] == 4 and out["rules"][0]["last_hit"] == (now - 5000) // 3600 * 3600, out["rules"][0]
assert "\n" in out["rules"][0]["logic"] and "198.51.100.7" in out["rules"][0]["sample"], "a good rule lost its text"
for source in ("servers", "gateway"):
    r = run(doc(good(source=source)))["rules"][0]
    assert (r["hits_24h"], r["hits_30d"], r["last_hit"]) == (None, None, None), "hits of a real server got out"
# A field that nobody knows stays here, at each level.
out = json.dumps(run(doc(good(agent="secret-agent"), host="secret-host", last_run={"t": now - 9, "passed": 1, "failed": 0, "live": True, "drift": 0, "by": "secret-user"})))
assert "secret" not in out, "an unknown field got out"
# One wrong part, and the rule is gone. The good one beside it stays.
for bad in (dict(id="../../etc/passwd"), dict(id=(ID % 5).upper()), dict(id=ID % 5 + "\n"), dict(id=5), dict(title=""), dict(title="x" * 91), dict(title=["a"]), dict(title="a\x1b[2Jb"), dict(title="two\nlines"),
            dict(title="right\u202eleft"), dict(title="zero\u200bwidth"), dict(what=None), dict(what="x" * 301), dict(what="It watches 10" ".1.2.3"), dict(level="HIGH"), dict(level=["high"]), dict(level={}), dict(source="siem"), dict(source=None),
            dict(state="great"), dict(state=True), dict(tests="3"), dict(tests=True), dict(tests=-1), dict(tests=2.5), dict(tests=10**6), dict(techniques="T1105"), dict(techniques=None)):
    got = run(doc(good(), good(5, **bad)))["rules"]
    assert [r["id"] for r in got] == [ID % 0], bad
for junk in (None, 5, "rule", [], {}, [good()]):
    assert len(run(doc(good(), junk))["rules"]) == 1, junk
# A text that isn't needed goes, and the rule stays. The addresses are in two pieces, as the leak test reads this file too.
for text in ("from 10" ".0.0.5", "from 192" ".168.4.4 port 22", "172" ".16.0.1", "172" ".31.255.1", "100" ".64.0.9", "169.254.1.1", "010" ".000.000.005", "\uff11\uff10.1.2.3", "fd12" ":3456:789a::1", "fe80::1", "VLAN" " 40", "vlan" "40", "nas" ".lan", "siem" ".internal",
             "tab\there", "nul\x00", "bell\x07", "a\u2028b", "\ud800", "ghp_" + "a" * 36, "x" * 1501, 7, ["a"], "", "  \n "):
    r = run(doc(good(blind=text, logic=text, sample=text)))["rules"][0]
    assert (r["blind"], r["logic"], r["sample"]) == (None, None, None), repr(text)
for text in ("203.0.113.9 and 192.0.2.1", "2001:db8::1", "version 110.1.2.3", "172.32.0.1", "11.0.0.1", "/usr/local/bin", "/etc/rc.local", "<script>alert(1)</script>"):   # a script is only a text: the page never makes HTML of it
    assert run(doc(good(sample=text)))["rules"][0]["sample"] == text, text
assert run(doc(good(techniques=["T1105", "<b>", "T1105\n", 5, "T\u0661\u0661\u0660\u0665", "T1059.004"])))["rules"][0]["techniques"] == ["T1105", "T1059.004"]
r = run(doc(good(hits_24h="4", hits_30d=-1, last_hit=now + 10**6)))["rules"][0]
assert (r["hits_24h"], r["hits_30d"], r["last_hit"]) == (None, None, None), r
assert len(run(doc(*[good(i) for i in range(256)]))["rules"]) == 200 and len(run(doc(good(), good(title="Another one")))["rules"]) == 1
for bad in (None, [], "run", {}, {"t": now, "passed": 1, "failed": 0, "live": 1, "drift": 0}, {"t": "now", "passed": 1, "failed": 0, "live": True, "drift": 0}, {"t": now + 9999, "passed": 1, "failed": 0, "live": True, "drift": 0}):
    assert run(doc(good(), last_run=bad))["last_run"] is None, bad
assert run(doc(good(), wazuh="<b>5</b>"))["wazuh"] is None and run(doc(good(), generated="x"))["generated"] >= now
for bad in (None, [], "x", {}, doc(), doc(good(), schema=2), doc(good(), schema=True), doc(good(), rules={}), doc(good(tests=None))):
    assert refused(bad), bad


# The loop: a good answer is written, and a bad one leaves the last good file alone.
class Stop(BaseException):
    pass


def loop(answer):
    def fetch(*a, **k):
        if isinstance(answer, Exception):
            raise answer
        return answer

    def stop(_):
        raise Stop
    feed.get, feed.time.sleep, feed.lab, feed.flights = fetch, stop, lambda: None, lambda: None
    with contextlib.suppress(Stop), contextlib.redirect_stdout(io.StringIO()):
        feed.main()


with tempfile.TemporaryDirectory() as folder:
    file = pathlib.Path(folder) / "detections.json"
    write, feed.OUT_DETECT, feed.DETECT = feed.write, str(file), "http://detect.test/public/detections.json"
    feed.write = lambda d, out=None: write(d, out or os.path.join(folder, "live.json"))
    loop(OSError("down"))
    assert not file.exists(), "a file without an answer"
    loop(doc(good()))
    kept = file.read_text()
    assert json.loads(kept)["rules"][0]["id"] == ID % 0
    for bad in (OSError("down"), {}, doc(), doc(good(id=1))):
        loop(bad)
        assert file.read_text() == kept, "a bad answer replaced the last good file"
    file.unlink()
    feed.DETECT = ""
    loop(doc(good()))
    assert not file.exists(), "it runs without DETECT_URL"
assert 'DETECT_URL: "${KSWU_DETECT_URL:-}"' in compose
print("ok   detections")
