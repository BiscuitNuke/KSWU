// What /attacks/ says about a day: who knocked, on which door, what they guessed and what they did inside. The build says it about the saved day,
// and the browser about the live one. No browser things in here.
import { clock, flood, good, n, read, story, sum } from "./day.js";

const text = (x, most) => typeof x === "string" && x.length > 0 && x.length <= most, pairs = (list, most) => (Array.isArray(list) ? list : []).filter(p => Array.isArray(p) && text(p[0], most) && good(p[1])), at = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180;
const KIND = ["ssh", "web", "smb", "ics", "other"];
/** The names of the doors in a line about one hit. Same order as the numbers in each hour. */
const SHORT = ["SSH", "web", "Windows", "industrial", "odds and ends"];
/** All of a feed that this page can use, or nothing if the day in it isn't right. A list with something wrong in it only loses that part.
 *  `places` says where a country is if the feed has no hit from it on the map. */
function parse(d, places = {}) {
  const day = read(d); if (!day) return null; const where = { ...places }, events = [];
  for (const e of Array.isArray(d.events) ? d.events : []) { const k = KIND.indexOf(e?.kind); if (!/^[A-Z]{2}$/.test(e?.cc) || k < 0 || !good(e.t) || !at(e.lat, e.lon)) continue; where[e.cc] = [e.lat, e.lon]; events.push({ t: e.t, cc: e.cc, k }); }
  return { ...day, delay: d.delay_s, sources: good(d.sources_24h) ? d.sources_24h : 0, countries: (Array.isArray(d.countries) ? d.countries : []).filter(c => /^[A-Z]{2}$/.test(c?.[0]) && text(c[1], 48) && good(c[2])).sort((a, b) => b[2] - a[2]), where, events: events.sort((a, b) => a.t - b.t),
    kinds: KIND.map((_, k) => sum(day.hours.map(h => h[k]))), pots: pairs(d.honeypots, 30), passwords: pairs(d.top_passwords_7d, 24), family: text(d.sample_family, 48) ? d.sample_family : "",
    seen: d.techniques_24h?.seen ? Object.fromEntries(Object.entries(d.techniques_24h.seen).filter(([id, v]) => /^T\d{4}(\.\d{3})?$/.test(id) && good(v?.[0])).map(([id, v]) => [id, v[0]])) : null };
}
const the = name => /^(United|Netherlands|Philippines|Dominican|Bahamas|Maldives|Gambia|Czech Republic)/.test(name) ? "the " + name : name, cap = s => s[0].toUpperCase() + s.slice(1);
/** Where they come from. One country with more than half of the day is news, and then the headline says so. An address says nothing about the person behind it. */
function lands({ countries, attacks }, cc) {
  if (!countries.length) return { title: "They knock from all over.", text: "The feed has no countries right now.", note: "", cc: "" };
  const [id, name, many] = countries.find(c => c[0] === cc) || countries[0], who = the(name);
  return { cc: id, title: countries[0][2] > attacks / 2 ? "One country made most of it." : "They knock from all over.", text: `Addresses in ${who} sent ${n(many)} of the ${n(attacks)}.`, note: `${cap(who)} is where the addresses are registered. It doesn't tell me who's behind them.` };
}
const rest = (all, shown, one, many) => { const k = all - shown; return k > 0 ? `And ${n(k)} more ${k === 1 ? one : many}.` : ""; };
/** The line under the number of a door: when it was at its loudest. */
function busy(hours, end, k) { const mine = hours.map(h => h[k]), most = Math.max(...mine); return most ? `loudest around ${clock(end)[mine.indexOf(most)]}` : "nobody tried it"; }
/** 24 blocks for one door, from 0 to 1. The root of the share, so that a loud hour doesn't hide the other 23. @returns {number[]} */
const strip = (hours, k) => { const mine = hours.map(h => h[k]), most = Math.max(1, ...mine); return mine.map(x => x ? +(0.16 + 0.84 * Math.sqrt(x / most)).toFixed(2) : 0); };
/** What kind of day it was, in the words of Home. An old day only gets a line if something loud was in it. */
const kind = (day, is) => { if (is !== "live" && !flood(day.hours)) return ""; const s = story(day, "live"); return `${s.title} ${s.text}`.trim(); };
/** What each ATT&CK label counts, in words. The first two always come first, then the ones with the most hits. */
const DID = { "T1110.001": "guessing a password", "T1059.004": "typing a command into the fake shell", T1105: "pulling down more of their tools", T1082: "checking what the box is", T1083: "looking around the files", T1057: "listing what else is running", "T1003.008": "reading the password hashes", "T1564.001": "hiding files in a temp folder", "T1098.004": "leaving their own SSH key", "T1053.003": "adding a cron job, so it comes back", "T1496.001": "mentioning a miner", T1098: "changing the password" };
/** What they did inside. @returns {{ title: string, text: string, list: [string, string, number][] }} */
function inside({ seen, family }, is) {
  const when = is === "live" ? "the last 24 hours" : "those 24 hours"; if (!seen) return { title: "If they get in, it's fake.", text: "The feed has no word on what they did in there right now.", list: [] };
  const ids = Object.keys(DID).filter(id => seen[id]), list = [...ids.slice(0, 2).filter(id => /^T1(110|059)/.test(id)), ...ids.filter(id => !/^T1(110|059)/.test(id)).sort((a, b) => seen[b] - seen[a])].slice(0, 6).map(id => [id, DID[id], seen[id]]);
  return seen["T1059.004"] ? { title: "Some of them get in.", text: `Into the fake one. The shell answers, the files look right, and none of it goes anywhere.${family ? ` The last malware I got out of it was ${family}.` : ""}`, list } : { title: "Nobody got in.", text: `No commands in the fake shell in ${when}. If they do get in, it answers, the files look right, and none of it goes anywhere.`, list };
}
/** The traps by name, with the most hits first. */
const POTS = { cowrie: "Cowrie", dionaea: "Dionaea", heralding: "Heralding", h0neytr4p: "h0neytr4p", rdphoneypot: "the RDP honeypot", conpot: "Conpot", tanner: "Tanner", honeytrap: "Honeytrap", mailoney: "Mailoney", redishoneypot: "the Redis one", adbhoney: "ADBHoney", ciscoasa: "the Cisco ASA one", citrixhoneypot: "the Citrix one", elasticpot: "Elasticpot", miniprint: "Miniprint", sentrypeer: "SentryPeer", wordpot: "Wordpot", dicompot: "Dicompot", medpot: "Medpot", ipphoney: "IPPHoney", endlessh: "Endlessh" };
const traps = pots => pots.length ? `The traps that took the most: ${pots.slice(0, 5).map(([id, k]) => `${POTS[id] || id} ${n(k)}`).join(", ")}.` : "";
/** Which week the passwords are from. */
const week = (is, old, saved) => is === "live" ? "this week" : is === "stale" ? `in the week up to ${old}` : `in the week up to ${saved}`;
export { SHORT, DID, parse, lands, rest, busy, strip, kind, inside, traps, week };
