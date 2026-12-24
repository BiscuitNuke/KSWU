// What the RoamArc page does without the 3D: the film, where the scroll picks the screen on the phone, and the two copies of a shared drive.
import { $, $$, calm, ksw, picker, say } from "./hub-ui.js";

/* ── The film. The page itself moves the words, the road and the truck. This only says which stop the truck is at, and how far along. ── */

const film = $("#film"), phone = $("#phone"), ride = $("#ride"), stops = $$("[data-stop]"), clamp = x => Math.min(1, Math.max(0, x));
const kit = stops.map(s => { const svg = $(`[data-screen=${s.dataset.stop}]`), all = q => [...svg.querySelectorAll(q)]; return { id: s.dataset.stop, svg, move: all("[data-move]")[0], parts: all("[data-part]"), bars: all(".grow"), pop: all("[data-pop]")[0] }; });
// All pieces are there at the half of a stop, so that there is time to look at the whole of it.
const play = ({ svg, move, parts, bars, pop }, p) => {
  if (move) move.style.transform = `translateY(${(p * 330).toFixed(1)}px)`; if (pop) svg.classList.toggle("off", p < 0.4);
  parts.forEach((e, i) => { e.style.opacity = clamp((p * 1.9 - 0.12) * parts.length - i).toFixed(2); }); bars.forEach(e => { e.style.transform = `scaleX(${clamp(p * 2).toFixed(3)})`; });
};
let on = -1, asked = false;
const look = () => {
  asked = false; const f = film.getBoundingClientRect(); if (f.bottom < -innerHeight || f.top > innerHeight * 2) return;
  const r = ride.getBoundingClientRect(), y = r.top + r.height * 0.7; let i = 0, p = 0; stops.forEach((s, k) => { const q = s.getBoundingClientRect(); if (q.top <= y) { i = k; p = clamp((y - q.top) / q.height); } });
  if (i !== on) { on = i; kit.forEach((k, n) => k.svg.classList.toggle("on", n === i)); film.dataset.at = kit[i].id; } play(kit[i], calm ? 1 : p);
};
const ask = () => { if (!asked) { asked = true; requestAnimationFrame(look); } };
if (!calm) kit.forEach(k => play(k, 0)); look(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
ksw.film = () => ({ at: kit[on].id });

/* ── A skin for the phone, and which copy of the drive you see ── */

const names = $$("[data-screen=garage] .name"), skins = $$("#skins button"), skin = picker("#skins", "skin", name => { phone.dataset.skin = name; names.forEach((n, i) => n.classList.toggle("now", skins[i].dataset.skin === name)); });
picker("#copy", "copy", name => { $("#map").dataset.shows = name; });
Object.assign(ksw.cmds, { skin: n => { const all = skins.map(b => b.dataset.skin); if (!all.includes(n)) return say(all.join("   ")); skin(n); $("[data-stop=garage]").scrollIntoView(); } });
