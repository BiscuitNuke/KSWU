// What the honeypot page does without the 3D: the day in the pot, and one attack that goes from stop to stop.
// Attackers write part of what is in the feed. All of it goes on the page as text, and only if it is a number, a country code or a kind that is known here.
import { $, $$, data, ksw, picker, say, tell } from "./hub-ui.js";
import { KINDS, bars, clock, good, hour, n, peak, read, step as bar, story } from "./day.js";
import { ago, follow, late } from "./feed.js";

const put = (where, text) => { $(where).textContent = text; };

/* ── One day in the pot. The same words and rules as on Home ── */
const dial = $("#hour"), chart = $("#chart"), drawn = $$(".bars g"), saved = { age: $("#age").textContent, when: $("#count-say").textContent }; let picked, attacks, delay, events = [], day;
const point = () => { const i = +dial.value, text = hour(day.hours[i], day.clock[i]); put("#hourout", text); dial.ariaValueText = text; drawn.forEach((b, k) => b.classList.toggle("on", k === i)); };
const pick = i => { dial.value = i; picked = day.end - (23 - dial.value) * 3600; point(); };
dial.addEventListener("input", () => pick(dial.value));
for (const t of ["pointermove", "pointerdown"]) chart.addEventListener(t, e => { if (t === "pointermove" && e.pointerType !== "mouse") return; const r = chart.getBoundingClientRect(), i = Math.min(23, Math.max(0, Math.floor((e.clientX - r.left) / r.width * 24))); if (i !== +dial.value) pick(i); });
const show = (d, is, age) => {
  const { title, text } = story(d, is); day = { ...d, clock: clock(d.end) };
  put(".count b", n(d.attacks)); put("#count-say", is === "gone" ? saved.when : is === "live" ? "attacks in the last 24 hours" : `attacks in 24 hours, as of ${ago(d.end)}`); put("#tale", title); put("#tale-more", text.startsWith(n(d.attacks)) ? "" : text); put("#age", age);
  put("label[for=hour]", `Drag through the ${is === "live" ? "last " : ""}24 hours`); [...$("#hours").children].forEach((e, i) => { e.textContent = /^(12|6) /.test(day.clock[i]) ? day.clock[i] : ""; });
  bars(d.hours).forEach(([flood, rest], i) => [[flood, 100 - flood], [rest, 100 - flood - rest]].forEach(([tall, y], k) => { const r = drawn[i].children[k + 1]; r.setAttribute("height", tall); r.setAttribute("y", y); }));
  dial.value = picked ? bar(picked, d.end) : peak(d.hours); point();
};
follow("/attacks.json", 60000, d => {
  const now = read(d); if (now) { attacks = now; delay = d.delay_s; events = Array.isArray(d.events) ? d.events.filter(known).sort((a, b) => b.t - a.t).slice(0, 40) : []; }
  if (!attacks) { show(data.saved, "gone", saved.age); return; }
  const old = late(attacks.end); show(attacks, old ? "stale" : "live", old || `Country level, ${Math.round(delay / 60)} min late. Read ${ago(attacks.end)}.`);
  // How often each fake machine was hit. The pot in 3D reads it. Nothing old goes there.
  ksw.pots = !old && now ? Object.fromEntries(data.machines.map(m => [m.pot, d.honeypots.find(p => p?.[0] === m.pot)?.[1]]).filter(([p, k]) => p && good(k))) : {}; tell("pots"); if (at < 0 || !ev) turn();
});

/* ── Follow one in ───────────────────────────────────────── */

const TYPES = { ssh: "SSH or Telnet", web: "Web", smb: "Remote desktop, file share or database", ics: "Industrial", other: "Something else" };
const known = e => good(e?.t) && /^[A-Z]{2}$/.test(e.cc) && KINDS.includes(e.kind);
const country = cc => { try { return new Intl.DisplayNames("en", { type: "region" }).of(cc); } catch { return cc; } };
const stops = $$("#stops-pick button").map(b => b.dataset.step), told = $$(".told>div"), next = $("#next"), line = $(".line"), rows = $$(".slip dd"); let at = 0, which = -1, ev;
// The next real one from the feed, the newest first. Without a feed there is no example, and the words are the same.
const turn = () => { ev = events.length ? events[which = (which + 1) % events.length] : null; slip(); };
const slip = () => {
  const end = at === stops.length - 1, real = ev && { country: country(ev.cc), type: TYPES[ev.kind], time: new Date(ev.t * 1000).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ") };
  put("#slip-h", end ? "What the map gets" : ev ? "A real one. What the logs keep" : "What the logs keep"); $(".slip").classList.toggle("end", end);
  for (const d of rows) { const f = d.dataset.field, out = !!d.closest(".out"); d.textContent = real?.[f] ?? (end ? out ? "goes out" : "stays here" : d.dataset.kept); }
};
const go = picker("#stops-pick", "step", name => {
  at = stops.indexOf(name); line.dataset.at = at; for (const d of told) d.classList.toggle("mute", d.dataset.step !== name); next.textContent = at === stops.length - 1 ? "Let another one in" : "Next"; slip();
});
next.addEventListener("click", () => { if (at === stops.length - 1) { turn(); go(stops[0]); } else go(stops[at + 1]); });
next.hidden = false; line.dataset.at = 0; show(data.saved, "gone", saved.age); slip();
Object.assign(ksw.cmds, { attacks: () => { $("#day").scrollIntoView(); say(`${n(day.attacks)} attacks in 24 hours. ${$("#age").textContent}`); } });

// With the 3D, the pot on a phone stands beside its button. The picture waits in the same place, so nothing jumps.
if (ksw.wanted) $("#top .box").classList.add("beside");

/* ── A phone gets the long lists folded, like the rest of what I did. Without scripts they are open. ── */
if (matchMedia("(max-width:599px)").matches) for (const [what, words] of [["#what .story p:nth-of-type(n+3):not(.tools)", "The rest of it"], ["#fits .fig", "Who can talk to whom"], ["#stops .tags", `All ${$$("#stops .tags li").length} techniques`]]) {
  const all = $$(what), d = document.createElement("details"), t = document.createElement("summary"); d.className = "others"; t.textContent = words; d.append(t); all[0].before(d); d.append(...all);
}
