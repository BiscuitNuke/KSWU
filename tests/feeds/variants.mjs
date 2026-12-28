// Feeds that are nearly the loud one. Each function changes the document: `f` is the file, attacks.json or live.json.
const attacks = change => (d, f) => { if (f === "attacks.json") change(d); }, live = change => (d, f) => { if (f === "live.json") change(d); }, rules = change => (d, f) => { if (f === "detections.json") change(d); };
const quiet = i => ({ ssh: 40 + i, web: 6, smb: 110, ics: 3, other: 20 });
/** A day from made-up numbers: remote desktop and the like, then SSH, for each hour. */
const made = (smb, ssh, desktop) => attacks(d => { d.hourly_24h = smb.map((n, i) => ({ smb: n, ssh: ssh[i], other: 12, web: 3 })); d.attacks_24h = d.hourly_24h.reduce((n, h) => n + Object.values(h).reduce((a, b) => a + b, 0), 0); d.honeypots = [["rdphoneypot", desktop], ["cowrie", 4000]]; });
const times = (n, list) => list.map(x => x * n);
const low = [30, 45, 20, 60, 25, 40, 35, 50, 20, 30, 55, 40, 25, 35, 45, 30, 20, 50];
/** The same day, seen `n` hours later: the flood lies further to the left. */
const later = n => attacks(d => { d.hourly_24h = [...d.hourly_24h.slice(n), ...d.hourly_24h.slice(0, n)]; });
export const VARIANTS = {
  "early": later(3), "earlier": later(6), "late": later(20),
  // The end of one flood on the left, and the tallest hour of the day all the way on the right.
  "morning": made([1600, 1500, 1200, 900, 25, ...low, 30], [40, 80, 70, 100, 45, ...low.map(n => n * 5), 1720], 5400),
  // A flood at both ends, and the tallest hour is not in the heavier one, so there is no low side for the words.
  "ends": made([1950, 1400, 1300, ...low, 1400, 1900, 1650], [50, 60, 40, ...low.map(n => n * 3), 60, 70, 50], 9000),
  // The same as morning, with six digits in an hour.
  "huge": made(times(400, [1600, 1500, 1200, 900, 25, ...low, 30]), times(400, [40, 80, 70, 100, 45, ...low.map(n => n * 5), 1720]), 2160000),
  // Two loud hours on SSH, and a normal day of remote desktop around them.
  "ssh": attacks(d => { d.hourly_24h = Array.from({ length: 24 }, (_, i) => i === 12 ? { ssh: 1180, smb: 40 } : i === 13 ? { ssh: 1090, smb: 30 } : quiet(i)); d.attacks_24h = d.hourly_24h.reduce((n, h) => n + Object.values(h).reduce((a, b) => a + b, 0), 0); d.honeypots = [["cowrie", 3400], ["rdphoneypot", 2300]]; }),
  // The feed runs, but one thing in it is wrong.
  "bad-word": attacks(d => { d.hourly_24h[4].ssh = "many"; }), "bad-text": attacks(d => { d.hourly_24h[4].ssh = "52"; }), "bad-hour": attacks(d => { d.hourly_24h[4] = null; }), "bad-pots": attacks(d => { d.honeypots = {}; }),
  "bad-time": attacks(d => { d.generated = "today"; }), "bad-short": attacks(d => { d.hourly_24h.pop(); }), "no-hours": attacks(d => { d.hourly_24h = null; }),
  "bad-flights": live(d => { delete d.flights.heard_today; d.lab.hosts = ["on", "off", "on", "parked"]; }),
  // Attackers write some of the words. None of them may turn into a part of the page.
  "nasty": attacks(d => { d.top_passwords_7d = [["<img src=x onerror=x()>", 30], ["</script><b>hi</b>", 20], ["__proto__", 9], ["{{7*7}}", 8]]; d.countries[0][1] = "<b>Nowhere</b>"; d.honeypots.unshift(["<i>pot</i>", 90000]); d.techniques_24h.seen["<u>T1</u>"] = [5, 1]; }),
  // One more hit than in the loud feed, and it just came in.
  "fresh": attacks(d => { d.events.push({ t: d.generated - 300, cc: "PK", kind: "ssh", lat: 29.33, lon: 68.55 }); d.attacks_24h++; }),
  // The detection rules. Text that looks like code stays text, and a wrong value doesn't reach the page.
  "nasty-rules": rules(d => { const evil = "<img src=x onerror=x()>"; Object.assign(d.rules[0], { title: evil, what: "</dd><script>x()</script>", blind: "{{7*7}}", logic: evil + "\n</pre><b>hi</b>", sample: evil, techniques: ["T1105", evil, "../../x", null] }); d.rules.push(null, 7, { ...d.rules[1], id: evil }, { ...d.rules[1], id: "00000000-0000-4000-8000-000000000099", level: "constructor" }, { ...d.rules[1], id: "00000000-0000-4000-8000-000000000098", state: "toString" }, { ...d.rules[1], id: "00000000-0000-4000-8000-000000000097", tests: "many" }); Object.assign(d.rules[2], { hits_24h: 7777, hits_30d: 8888, last_hit: d.generated }); }),
  "bad-run": rules(d => { d.last_run.t = "today"; }), "bad-schema": rules(d => { d.schema = 2; }), "drift": rules(d => { d.last_run.drift = 2; }),
  "no-lists": attacks(d => { d.events = null; d.countries = {}; d.top_passwords_7d = []; d.techniques_24h = null; }),
  "nobody-in": attacks(d => { delete d.techniques_24h.seen["T1059.004"]; }),
  "future": (d, f) => { d[f === "live.json" ? "updated" : "generated"] += 172800; if (d.last_run) d.last_run.t += 400000; },
  // The feed as it was on ksw.dev before this version: only if all of a kind answer, and the share of the day.
  "first-feed": live(d => { delete d.lab.hosts; d.lab.services = d.lab.services.map(({ name, uptime24 }) => ({ name, uptime24, up: name !== "PowerEdge hosts" })); }),
  "all-on": live(d => { d.lab.hosts = ["on", "on", "on", "on"]; }), "no-monitoring": live(d => { d.lab.stale = true; }),
  // PARKED_HOSTS isn't set, so there is no list of the hosts, only a number.
  "down": live(d => { delete d.lab.hosts; Object.assign(d.lab.services.find(s => s.name === "PowerEdge hosts"), { up: false, state: "down", on: 2, of: 4 }); }),
  "storage-down": live(d => { Object.assign(d.lab.services.find(s => s.name === "Storage"), { up: false, state: "down", on: 0 }); }),
};
