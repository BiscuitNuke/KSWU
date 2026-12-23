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
