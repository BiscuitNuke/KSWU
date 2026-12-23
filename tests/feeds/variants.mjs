// Feeds that are nearly the loud one. Each function changes the document: `f` is the file, attacks.json or live.json.
const attacks = change => (d, f) => { if (f === "attacks.json") change(d); }, live = change => (d, f) => { if (f === "live.json") change(d); };
const quiet = i => ({ ssh: 40 + i, web: 6, smb: 110, ics: 3, other: 20 });
/** The same day, seen `n` hours later: the flood lies further to the left. */
const later = n => attacks(d => { d.hourly_24h = [...d.hourly_24h.slice(n), ...d.hourly_24h.slice(0, n)]; });
export const VARIANTS = {
  "early": later(3), "earlier": later(6), "late": later(20),
  // Two loud hours on SSH, and a normal day of remote desktop around them.
  "ssh": attacks(d => { d.hourly_24h = Array.from({ length: 24 }, (_, i) => i === 12 ? { ssh: 1180, smb: 40 } : i === 13 ? { ssh: 1090, smb: 30 } : quiet(i)); d.attacks_24h = d.hourly_24h.reduce((n, h) => n + Object.values(h).reduce((a, b) => a + b, 0), 0); d.honeypots = [["cowrie", 3400], ["rdphoneypot", 2300]]; }),
  // The feed runs, but one thing in it is wrong.
  "bad-word": attacks(d => { d.hourly_24h[4].ssh = "many"; }), "bad-text": attacks(d => { d.hourly_24h[4].ssh = "52"; }), "bad-hour": attacks(d => { d.hourly_24h[4] = null; }), "bad-pots": attacks(d => { d.honeypots = {}; }),
  "bad-time": attacks(d => { d.generated = "today"; }), "bad-short": attacks(d => { d.hourly_24h.pop(); }), "no-hours": attacks(d => { d.hourly_24h = null; }),
  "bad-flights": live(d => { delete d.flights.heard_today; d.lab.hosts = ["on", "off", "on", "parked"]; }),
  "future": (d, f) => { d[f === "live.json" ? "updated" : "generated"] += 172800; },
  // PARKED_HOSTS isn't set, so there is no list of the hosts, only a number.
  "down": live(d => { delete d.lab.hosts; Object.assign(d.lab.services.find(s => s.name === "PowerEdge hosts"), { up: false, state: "down", on: 2, of: 4 }); }),
  "storage-down": live(d => { Object.assign(d.lab.services.find(s => s.name === "Storage"), { up: false, state: "down", on: 0 }); }),
};
