// What Home does without the 3D: the rack's backdrop, the day on the honeypot, the zone picker, the switch of the desk PC and the live numbers.
import { $, $$, data, calm, ksw, tell, say, go, night } from "./ui.js";
import { bars, clock, each, good, hour, n, peak, read, room, step as bar, story, word } from "./day.js";
import { ago, follow, late } from "./feed.js";
import "./walk.js";

// A box can have one picture for a phone and one for all other screens.
const swap = (box, name) => { const img = box.querySelector("img"), phone = box.querySelector("source"), at = img.src.replace(/still-[^/]+$/, "still-" + name); if (img.src === at + ".webp") return; img.src = at + ".webp"; if (phone) phone.srcset = at + "-phone.webp"; };

/* ── The rack's own backdrop. On a phone the black climbs behind it, and without 3D the picture changes over. ── */
{
  const stand = $("#walk .box"), part = $("#n1"), slab = $("#top .slab"), words = $$("#top h1, #top .words p, #top .words .btn"), step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; let due = false;
  const paint = () => {
    due = false; const h = innerHeight, under = stand.offsetWidth > innerWidth * 0.9, tall = stand.offsetHeight, edge = part.getBoundingClientRect().top, way = scrollY / Math.max(1, edge + scrollY - tall);
    if (under) stand.style.setProperty("--wipe", (12 + 80 * step(0, 0.5, way) + 8 * step(0.5, 0.95, way)).toFixed(1) + "%"); else {
      // Raise the slant, and start it far enough right that it passes under every word.
      const rise = 0.12 + 0.43 * step(0, 0.3, scrollY / h), f = slab.getBoundingClientRect(); let from = 0;
      for (const e of words) { const q = e.getBoundingClientRect(), x = (q.right + 18 - f.left) / f.width, room = 1 - (q.bottom + 16 - f.top) / f.height; if (rise > room) from = Math.max(from, (rise * x - Math.max(0, room)) / (rise - Math.max(0, room))); }
      slab.style.setProperty("--rise", (rise * 100).toFixed(1) + "%"); slab.style.setProperty("--from", (from * 100).toFixed(1) + "%");
    }
    swap(stand, (under ? way > 0.6 : edge < h * 0.55) ? "n1" : "top");
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(paint); } }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); document.fonts?.ready.then(ask); paint();
}

/* ── One day on the honeypot. The words, the plain bars, the slider and the 3D all read ksw.day. ── */
const dial = $("#hour"), drawn = $$(".bars g"); let picked;
const point = () => { const i = ksw.hour = +dial.value, text = hour(ksw.day.hours[i], ksw.day.clock[i]); $("#hourout").textContent = text; dial.setAttribute("aria-valuetext", text); drawn.forEach((b, k) => b.classList.toggle("on", k === i)); tell("hour", i); };
dial.addEventListener("input", () => { picked = ksw.day.end - (23 - dial.value) * 3600; point(); });
// The chart goes from side to side. The words stand where its bars are low, or above it if there is no such place.
// Above the chart, the words take as many lines as they need, so the bars start below the last one. This is measured once for each day and size.
const place = () => { const [side, many] = room(ksw.day.hours), wide = many / 24 * innerWidth, e = $("#attack"); e.dataset.words = wide < 300 ? "top" : side; e.style.setProperty("--room", (many / 24 * 92 - 2).toFixed(1) + "vw"); const w = $("#attack .words"); e.style.setProperty("--words", w.offsetTop + w.offsetHeight + "px"); };
const show = (day, is, age) => {
  const { title, text } = story(day, is), h = $("#a-h"); ksw.day = { ...day, clock: clock(day.end), each: each(day.hours) };
  h.textContent = title; h.classList.toggle("long", title.length > 40); $("#a-text").textContent = text; $("#a-age").textContent = age; place();
  $("label[for=hour]").textContent = is === "live" ? "Drag through the last 24 hours" : "Drag through the 24 hours";
  bars(day.hours).forEach(([flood, rest], i) => [[flood, 100 - flood], [rest, 100 - flood - rest]].forEach(([tall, y], k) => { const r = drawn[i].children[k + 1]; r.setAttribute("height", tall); r.setAttribute("y", y); }));
  // The hours move on while the page is open. Stay on the hour that the visitor picked, or show the worst one.
  dial.value = picked ? bar(picked, day.end) : peak(day.hours); tell("day"); point();
};
addEventListener("resize", place); document.fonts.ready.then(place); const saved = `A saved day, up to ${data.saved.date}.`; show(data.saved, "live", saved); $("label[for=hour]").textContent = "Drag through the 24 hours";

/* ── The live numbers. A number that is old says how old, and a saved one says its date. ── */
const row = (what, num, label) => { const b = $(`[data-feed=${what}]`); b.textContent = n(num); b.closest("div").querySelector("i").textContent = label; };
let attacks, live;   // the last good answer. When a feed goes away, the numbers stay and get old
follow("/attacks.json", 60000, d => {
  if (read(d)) attacks = d; if (!attacks) return show(data.saved, "gone", saved);
  const day = read(attacks), old = late(day.end); row("attacks", day.attacks, old ? `attacks in 24 hours, as of ${ago(day.end)}` : "attacks in the last 24 hours");
  show(day, old ? "stale" : "live", old || `Country level, ${Math.round(attacks.delay_s / 60)} min late. Read ${ago(day.end)}.`);
});
const NORMAL = ["on", "on", "on", "parked"], caps = t => t.replace(/^./, c => c.toUpperCase());
const racked = (list, all) => {
  const count = s => list.filter(x => x === s).length, parked = count("parked"), off = count("off"), many = parked + off > 1 ? "The dark ones are" : "The dark one is";
  let title = `${off ? word(off) + " down" : parked ? word(parked) + " asleep" : "all awake"}`, text = off && parked ? `${caps(word(parked))} of the dark ones ${parked > 1 ? "are" : "is"} parked on purpose. The other ${off > 1 ? word(off) + " are" : "one is"} down.` : off ? many + " down right now." : parked ? many + " parked on purpose." : "All four are on right now.";
  // Without the list there is only a number, so nobody knows which one is down.
  if (all) { title = `${word(all.on)} running`; text = `Only ${word(all.on)} of ${word(all.of)} answer right now, and I ${all.parked ? "only parked " + word(all.parked) : "didn't park any"}.`; }
  $("#hosts-h").textContent = `${caps(word(all?.of ?? 4))} hosts, ${title}`; $("#hosts-say").textContent = text;
};
follow("/live.json", 60000, d => {
  if (good(d?.updated)) live = d; const f = live?.flights, old = live && late(live.updated);
  // stale is set when the feed runs but the machine behind it doesn't answer. Then nobody knows how old the number is.
  if (good(f?.heard_today)) row("heard", f.heard_today, old ? `aircraft heard, as of ${ago(live.updated)}` : f.stale ? "aircraft heard, last good answer" : "aircraft heard today");
  // An old answer says nothing about a machine now, so the rack goes back to the way it normally is.
  const lab = !old && !live?.lab?.stale && live?.lab, all = lab && Array.isArray(lab.services) && lab.services.find(s => s?.name === "PowerEdge hosts");
  const list = lab?.hosts?.length === 4 && lab.hosts.every(s => /^(on|off|parked)$/.test(s)) && lab.hosts;
  racked(list || NORMAL, !list && all?.state === "down" && good(all.on) && good(all.of) && all); ksw.hosts = list || NORMAL; ksw.listed = !!list; ksw.lab = lab?.services || []; tell("lab");
});

/* ── The zone picker ─────────────────────────────────────── */
const pick = $("#own"), OWN = ["honeypot", "internet", "servers"];
const own = z => {
  ksw.own = z; for (const b of pick.children) b.setAttribute("aria-pressed", b.dataset.z === z);
  for (const f of $("#flows").children) f.classList.toggle("mute", f.dataset.z !== z);
  if (!$("#zones .box").classList.contains("live")) swap($("#zones .box"), z === OWN[0] ? "zones" : "zones-" + z); tell("own", z);   // the 3D shows it already, so don't load a picture for nothing
};
pick.addEventListener("click", e => { if (e.target.dataset.z) own(e.target.dataset.z); }); pick.hidden = false; ksw.own = OWN[0];
// The list is as high as its longest set of rules, so the buttons and the rest of the page stay where they are.
{ const list = $("#flows"); let was = 0; const keep = () => { was = innerWidth; list.style.minHeight = ""; const tall = OWN.map(z => { for (const f of list.children) f.classList.toggle("mute", f.dataset.z !== z); return list.offsetHeight; }); for (const f of list.children) f.classList.toggle("mute", f.dataset.z !== ksw.own); list.style.minHeight = Math.max(...tall) + "px"; }; keep(); document.fonts.ready.then(keep); addEventListener("resize", () => { if (innerWidth !== was) keep(); }); }

/* ── The desk PC. It sleeps when I do: from 11 PM to 7 AM it starts shut down. The switch also works without the 3D. ── */
const power = $("#power"), flip = on => { ksw.on = on; power.textContent = on ? "Shut it down" : "Boot it"; if (!$("#me .box").classList.contains("live")) swap($("#me .box"), on ? "desk" : "desk-off"); tell("power", on); };
flip(!night()); if (!ksw.on) $("#mesay").textContent = "Should be asleep."; power.hidden = false;
power.addEventListener("click", () => { flip(!ksw.on); $("#mesay").textContent = ""; if (ksw.on) tell("boot"); });

/* ── Commands that only Home can answer ──────────────────── */
Object.assign(ksw.cmds, {
  attacks: () => { go("attack"); say(`${n(ksw.day.attacks)} attacks in 24 hours. ${$("#a-age").textContent}`); }, verify: () => { go("proof"); say(data.verdict); }, card: () => { go("contact"); tell("flip"); },
  clover: () => { const row = $("#work .row[href='/projects/hambot/']"); if (!row) return go("work"); row.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); say("Clover runs the place."); },
  mat: () => { go("n2"); tell("mat", true); say("there are 7 things on it."); }, "8": () => { go("me"); tell("card8"); },
  own: z => { if (!OWN.includes(z)) return say("own what? try: own honeypot"); go("zones"); own(z); say("you own: " + data.names[z] + ". good luck."); },
});
