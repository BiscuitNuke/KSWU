// What Home does without the 3D: the rack's backdrop, the day on the honeypot, the zone picker, the switch of the desk PC and the live numbers.
import { $, $$, data, calm, ksw, tell, say, go, night } from "./ui.js";
import { bars, clock, good, hour, n, peak, read, room, step as bar, story } from "./day.js";
import { ago, follow, late } from "./feed.js";
import { hosts } from "./hosts.js";
import { often, part } from "./walk.js";

const put = (where, text) => { $(where).textContent = text; }, box = id => $(id + " .box"), sized = f => { addEventListener("resize", f); document.fonts.ready.then(f); };

// A box can have one picture for a phone and one for all other screens.
const swap = (box, name) => { const img = box.querySelector("img"), phone = box.querySelector("source"), at = img.src.replace(/still-.*/, `still-${name}.webp`); if (img.src === at) return; img.src = at; if (phone) phone.srcset = at.replace(".webp", "-phone.webp"); };
const still = (id, name) => { if (!box(id).classList.contains("live")) swap(box(id), name); };   // the 3D shows it already, so don't load a picture for nothing

// With the 3D, the first view holds still a little longer, so there is time to see the screws come out. Known from the start, so nothing jumps when the 3D comes.
if (ksw.wanted) $("#walk").classList.add("long");

/* ── The rack's own backdrop. On a phone the black climbs behind it, and without 3D the picture changes over. ── */
{
  const stand = box("#walk"), n1 = $("#n1"), slab = $("#top .slab"), words = $$("#top h1, #top .words p, #top .words .btn"), ease = (a, b, x) => { x = part(a, b, x); return x * x * (3 - 2 * x); };
  document.fonts.ready.then(often(() => {
    const h = innerHeight, under = stand.offsetWidth > innerWidth * 0.9, tall = stand.offsetHeight, edge = n1.getBoundingClientRect().top, way = scrollY / Math.max(1, edge + scrollY - tall);
    if (under) stand.style.setProperty("--wipe", (12 + 80 * ease(0, 0.5, way) + 8 * ease(0.5, 0.95, way)).toFixed(1) + "%"); else {
      // Raise the slant, and start it far enough right that it passes under every word.
      const rise = 0.12 + 0.43 * ease(0, 0.3, scrollY / h), f = slab.getBoundingClientRect(); let from = 0;
      for (const e of words) { const q = e.getBoundingClientRect(), x = (q.right + 18 - f.left) / f.width, room = Math.max(0, 1 - (q.bottom + 16 - f.top) / f.height); if (rise > room) from = Math.max(from, (rise * x - room) / (rise - room)); }
      slab.style.setProperty("--rise", (rise * 100).toFixed(1) + "%"); slab.style.setProperty("--from", (from * 100).toFixed(1) + "%");
    }
    swap(stand, (under ? way > 0.6 : edge < h * 0.55) ? "n1" : "top");
  }));
}

/* ── One day on the honeypot. The words, the plain bars, the slider and the 3D all read ksw.day. ── */
const dial = $("#hour"), drawn = $$(".bars g"); let picked, attacks, delay, live;   // attacks and live: the last good answer. When a feed goes away, the numbers stay and get old
const point = () => { const i = ksw.hour = +dial.value, text = hour(ksw.day.hours[i], ksw.day.clock[i]); put("#hourout", text); dial.ariaValueText = text; drawn.forEach((b, k) => b.classList.toggle("on", k === i)); tell("hour", i); };
dial.addEventListener("input", () => { picked = ksw.day.end - (23 - dial.value) * 3600; point(); });
// The chart goes from side to side. The words stand where its bars are low, or above it if there is no such place.
// Above the chart, the words take as many lines as they need, so the bars start below the last one. This is measured once for each day and size.
const place = () => { const [side, many] = room(ksw.day.hours), wide = many / 24 * innerWidth, e = $("#attack"); e.dataset.words = wide < 300 ? "top" : side; e.style.setProperty("--room", (many / 24 * 92 - 2).toFixed(1) + "vw"); const w = $("#attack .words"); e.style.setProperty("--words", w.offsetTop + w.offsetHeight + "px"); };
const show = (day, is, age) => {
  const { title, text } = story(day, is); ksw.day = { ...day, clock: clock(day.end) };
  put("#a-h", title); $("#a-h").classList.toggle("long", title.length > 40); put("#a-text", text); put("#a-age", age); place();
  put("label[for=hour]", `Drag through the ${attacks && is === "live" ? "last " : ""}24 hours`);
  bars(day.hours).forEach(([flood, rest], i) => [[flood, 100 - flood], [rest, 100 - flood - rest]].forEach(([tall, y], k) => { const r = drawn[i].children[k + 1]; r.setAttribute("height", tall); r.setAttribute("y", y); }));
  // The hours move on while the page is open. Stay on the hour that the visitor picked, or show the worst one.
  dial.value = picked ? bar(picked, day.end) : peak(day.hours); tell("day"); point();
};
sized(place); const saved = $("#a-age").textContent; show(data.saved, "live", saved);

/* ── The live numbers. A number that is old says how old, and a saved one says its date. ── */
const row = (what, num, label) => { const b = `[data-feed=${what}]`; put(b, n(num)); put(`:has(>${b})+i`, label); };
follow("/attacks.json", 60000, d => {
  const now = read(d); if (now) { attacks = now; delay = d.delay_s; } if (!attacks) return show(data.saved, "gone", saved);
  const { end } = attacks, old = late(end); row("attacks", attacks.attacks, `attacks in ${old ? `24 hours, as of ${ago(end)}` : "the last 24 hours"}`);
  show(attacks, old ? "stale" : "live", old || `Country level, ${Math.round(delay / 60)} min late. Read ${ago(end)}.`);
});
follow("/live.json", 60000, d => {
  if (good(d?.updated)) live = d; const f = live?.flights, old = live && late(live.updated);
  // stale is set when the feed runs but the machine behind it doesn't answer. Then nobody knows how old the number is.
  if (good(f?.heard_today)) row("heard", f.heard_today, "aircraft heard" + (old ? ", as of " + ago(live.updated) : f.stale ? ", last good answer" : " today"));
  const lab = live?.lab, { title, text } = hosts(lab, old && ago(live.updated)); put("#hosts-h", title); put("#hosts-say", text);
  ksw.live = !old && !lab?.stale && lab; tell("lab");   // the rack in 3D reads it
});

/* ── The zone picker ─────────────────────────────────────── */
const pick = $("#own"), OWN = ["honeypot", "internet", "servers"];
const own = z => {
  ksw.own = z; for (const b of pick.children) b.ariaPressed = b.dataset.z === z;
  for (const f of $("#flows").children) f.classList.toggle("mute", f.dataset.z !== z);
  still("#zones", "zones" + (z === OWN[0] ? "" : "-" + z)); tell("own", z);
};
pick.addEventListener("click", e => { if (e.target.dataset.z) own(e.target.dataset.z); }); pick.hidden = false; ksw.own = OWN[0];

/* ── The desk PC. It sleeps when I do: from 11 PM to 7 AM it starts shut down. The switch also works without the 3D. ── */
const power = $("#power"), flip = on => { ksw.on = on; power.textContent = on ? "Shut it down" : "Boot it"; still("#me", "desk" + (on ? "" : "-off")); tell("power", on); };
flip(!night()); if (!ksw.on) put("#mesay", "Should be asleep."); power.hidden = false;
power.addEventListener("click", () => { flip(!ksw.on); put("#mesay", ""); if (ksw.on) tell("boot"); });

/* ── Commands that only Home can answer ──────────────────── */
const to = (id, line) => { go(id); say(line); };
Object.assign(ksw.cmds, {
  attacks: () => to("attack", `${n(ksw.day.attacks)} attacks in 24 hours. ${$("#a-age").textContent}`), verify: () => to("proof", data.verdict), card: () => { go("contact"); tell("flip"); },
  clover: () => { $("#work [href*=hambot]").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); say("Clover runs the place."); },
  mat: () => { to("n2", "there are 7 things on it."); tell("mat"); }, "8": () => { go("me"); tell("card8"); },
  own: z => { if (!OWN.includes(z)) return say("own what? try: own honeypot"); to("zones", `you own: ${data.names[z]}. good luck.`); own(z); },
});
