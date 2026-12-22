// What Home does without the 3D: the rack's backdrop, the hour slider and the zone picker.
import { $, $$, data, ksw, tell, say, go } from "./ui.js";
import "./walk.js";

ksw.hour = 15; ksw.own = "honeypot";
const swap = (img, name) => { const to = img.src.replace(/[^/]+$/, name + ".webp"); if (img.src !== to) img.src = to; };

/* ── The rack's own backdrop. On a phone the black climbs behind it, and without 3D the picture changes over. ── */
const stand = $("#walk .box");
if (stand) {
  const pic = stand.querySelector("img"), part = $("#n1"); let due = false;
  const slab = $("#top .slab"), words = $$("#top h1, #top .words p, #top .words .btn"), step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const paint = () => {
    due = false; const h = innerHeight, under = stand.offsetWidth > innerWidth * 0.9, tall = stand.offsetHeight, edge = part.getBoundingClientRect().top, way = scrollY / Math.max(1, edge + scrollY - tall);
    if (under) stand.style.setProperty("--wipe", (12 + 80 * step(0, 0.5, way) + 8 * step(0.5, 0.95, way)).toFixed(1) + "%"); else {
      // Raise the slant, and start it far enough right that it passes under every word.
      const rise = 0.12 + 0.43 * step(0, 0.3, scrollY / h), f = slab.getBoundingClientRect(); let from = 0;
      for (const e of words) { const q = e.getBoundingClientRect(), x = (q.right + 18 - f.left) / f.width, room = 1 - (q.bottom + 16 - f.top) / f.height; if (rise > room) from = Math.max(from, (rise * x - Math.max(0, room)) / (rise - Math.max(0, room))); }
      slab.style.setProperty("--rise", (rise * 100).toFixed(1) + "%"); slab.style.setProperty("--from", (from * 100).toFixed(1) + "%");
    }
    swap(pic, (under ? way > 0.6 : edge < h * 0.55) ? "still-n1" : "still-top");
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(paint); } }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); document.fonts?.ready.then(ask); paint();
}

/* ── The hour slider ─────────────────────────────────────── */
const hour = $("#hour");
if (hour) {
  const out = $("#hourout"), bars = $$(".bars g"), n = x => x.toLocaleString("en-US");
  const say = () => { const i = ksw.hour = +hour.value, h = data.hours[i], sum = h.reduce((a, b) => a + b, 0); out.textContent = sum ? `About ${data.clock[i]}: ${n(sum)} attacks in an hour, ${n(h[2])} on remote desktop and file sharing.` : `About ${data.clock[i]}: nothing recorded.`; hour.setAttribute("aria-valuetext", out.textContent); bars.forEach((b, k) => { b.classList.toggle("on", k !== i); }); tell("hour", i); };
  hour.addEventListener("input", say); say();
}

/* ── The zone picker ─────────────────────────────────────── */
const pick = $("#own"), list = $("#flows");
const own = z => {
  ksw.own = z; for (const b of pick.children) b.setAttribute("aria-pressed", b.dataset.z === z);
  list.replaceChildren(...data.flows.filter(f => f[0] === z).map(f => { const li = document.createElement("li"), b = document.createElement("b"); if (!f[2]) li.className = "no"; b.textContent = (f[2] ? "Gets to " : "Stopped at ") + data.names[f[1]]; li.append(b, " ", f[3]); return li; }));
  if (!$("#zones .box").classList.contains("live")) swap($("#zones .box img"), `still-zones${z === "honeypot" ? "" : "-" + z}`); tell("own", z);
};
if (pick) { for (const z of ["honeypot", "internet", "servers"]) { const b = document.createElement("button"); b.type = "button"; b.dataset.z = z; b.setAttribute("aria-pressed", z === "honeypot"); b.textContent = data.names[z].replace(/^the /, "").replace(/^./, c => c.toUpperCase()); b.addEventListener("click", () => own(z)); pick.append(b); } pick.hidden = false; }

/* ── Commands that only Home can answer ──────────────────── */
Object.assign(ksw.cmds, {
  attacks: () => { go("attack"); say(data.live); }, verify: () => { go("proof"); say(data.verdict); }, card: () => { go("contact"); tell("flip"); },
  mat: () => { go("n2"); tell("mat", true); say("there are 7 things on it."); }, "8": () => { go("me"); tell("card8"); }, ls: () => { go("work"); say(data.builds.map(b => b[0]).join("   ")); },
  own: z => { if (!["honeypot", "internet", "servers"].includes(z)) return say("own what? try: own honeypot"); go("zones"); own(z); say("you own: " + data.names[z] + ". good luck."); },
});
