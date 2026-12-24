// What the Flight Wall page does without the 3D: the sign is off at night, the live numbers, and one message on its way from the antenna to the wall.
import { $, $$, calm, ksw, night, tell } from "./hub-ui.js";
import { ago, follow, late } from "./feed.js";
import { often, part } from "./walk.js";
import { AMBER, FLIGHTS, GREY, ORANGE, TALL, WHITE, WIDE, black, flight, real, text } from "./led.js";

const put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, box = $("#top .box"), say = $("#signsay"), wake = $("#wake"), apart = $("#apart");

/* ── The sign. It knows what time it is here. ── */
const sign = ksw.sign = { on: true, woken: false, apart: false, at: 0, real: null, draw: null };
// Off at night, unless somebody woke it here or the feed says that the real one is on. `asleep` is for the test and for the picture of it.
const lit = () => !sign.asleep && (sign.woken || !!sign.awake || !night()), pages = () => [...sign.real ? [sign.real] : [], ...FLIGHTS], show = () => {
  const list = pages(), f = list[sign.at %= list.length]; sign.on = lit(); sign.draw = c => !sign.on ? black(c) : f.type && !f.call ? real(c, f) : flight(c, f);
  put(say, !sign.on ? "It's off. I sleep in there." : f.call ? "Example flights" : "On the real one right now"); wake.hidden = sign.on; apart.classList.toggle("two", !sign.on); apart.ariaPressed = sign.apart; put(apart, sign.apart ? "Put it back" : "Take it apart");
  // Without the 3D the picture changes. With it, the 3D shows it already, so don't load a picture for nothing.
  const img = box.querySelector("img"), small = box.querySelector("source"), name = "still-flight-wall" + (sign.apart ? "-apart" : sign.on ? "" : "-off"); if (!box.classList.contains("live") && !img.src.includes(name + ".")) { img.src = img.src.replace(/still-[\w-]+/, name); small.srcset = img.src.replace(".webp", "-phone.webp"); }
  tell("sign");
};
ksw.show = show; ksw.next = () => { sign.at++; show(); }; ksw.apart = () => { sign.apart = !sign.apart; show(); };
wake.addEventListener("click", () => { sign.woken = true; show(); apart.focus(); }); apart.addEventListener("click", ksw.apart);
Object.assign(ksw.cmds, { apart: ksw.apart, next: ksw.next }); $("#signbar").hidden = false; show(); setInterval(() => { if (sign.on !== lit()) show(); }, 30000);

/* ── The live numbers. A number that is old says how old, and no number is a dash. ── */
const cell = id => $(`[data-feed=${id}]`), good = Number.isFinite;
follow("/live.json", 60000, d => {
  const f = good(d?.updated) && d.updated < Date.now() / 1000 + 300 && d.flights || null, old = f && late(d.updated), num = v => good(v) ? v.toLocaleString("en-US") : "–", up = f?.on_board, plane = up && typeof up.type === "string" && { type: up.type, alt_ft: good(up.alt_ft) ? up.alt_ft : 0 };
  put(cell("in_range"), num(f?.in_range)); put(cell("heard_today"), num(f?.heard_today)); put(cell("farthest_nm"), good(f?.farthest_nm) ? num(f.farthest_nm) + " nm" : "–");
  // The feed knows when the board is off. By day the page doesn't say so, as nobody needs to know when I'm out.
  put(cell("on_board"), !f ? "–" : plane ? plane.type + (plane.alt_ft ? `, ${num(plane.alt_ft)} ft` : "") : f.board_on === false && night() ? "It's off. I sleep in there." : "No plane right now");
  put(cell("when"), !f ? "No feed right now, so no numbers." : old || (f.stale ? "My receiver isn't answering. That was its last good answer." : `Updated ${ago(d.updated)}.`));
  const fresh = f && !old && !f.stale, was = JSON.stringify([sign.real, sign.awake]); sign.real = fresh && plane || null; sign.awake = fresh && f.board_on === true; if (was !== JSON.stringify([sign.real, sign.awake])) { sign.at = 0; show(); }
});

/* ── One message, five stops ── */
// A real ADS-B message that says a callsign: 112 bits, with its checksum. A made-up plane sends it.
const bits = (() => {
  const call = FLIGHTS[0].call.padEnd(8), six = [...call].map(l => (l === " " ? 32 : l < "A" ? l.charCodeAt(0) : l.charCodeAt(0) - 64).toString(2).padStart(6, "0")).join(""), head = "10001" + "101" + "101010111100110111101111" + "00100" + "011" + six, m = [...head + "0".repeat(24)].map(Number), G = "1111111111111010000001001";
  for (let i = 0; i < 88; i++) if (m[i]) for (let k = 0; k < 25; k++) m[i + k] ^= +G[k]; return head + m.slice(88).join("");
})();
const NAME = [40, 88], low = "#5d4f42", draw = [
  // Each microsecond has two halves. A pulse in the first one is a one, in the second one a zero. In front are the four pulses that say: here comes a message.
  c => { black(c); const half = new Set([0, 2, 7, 9]); [...bits].forEach((b, i) => half.add(16 + i * 2 + (b === "1" ? 0 : 1))); for (const y of [0, 1]) for (let i = 0; i < 120; i++) { const on = half.has(i + y * 120), base = 29 + y * 31, x = 8 + i * 2; c.fillStyle = i + y * 120 < 16 ? WHITE : ORANGE; const h = on ? 20 - (i * 7 % 4) : 1 + (i * 5 % 3 ? 0 : 1); c.fillRect(x, base - h, 2, h); } },
  c => { black(c); [...bits].forEach((b, i) => text(c, b, 4 + i % 28 * 9, 4 + Math.floor(i / 28) * 15, i >= NAME[0] && i < NAME[1] ? ORANGE : low, 1)); },
  c => { black(c); const f = FLIGHTS[0], [h, v] = f.how.split(" "); [["Callsign", f.call], ["Height", h], ["Speed", v], ["Away", f.more]].forEach(([a, b], i) => { const x = 8 + i % 2 * 128, y = 5 + (i >> 1) * 31; text(c, a, x, y, GREY); text(c, b, x, y + 10, i ? ORANGE : AMBER, 2); }); },
  c => { black(c); [FLIGHTS[2], FLIGHTS[0], FLIGHTS[1]].forEach((f, i) => { const y = 3 + i * 20, on = i === 1; if (on) { c.fillStyle = ORANGE; c.fillRect(0, y - 1, WIDE, 18); } const ink = on ? "#000" : GREY; text(c, f.call, 6, y + 1, ink, 2); text(c, f.type, 124, y + 5, ink); text(c, f.more, 250, y + 1, ink, 2, true); }); },
  c => flight(c, FLIGHTS[0]),
];
const path = $("#stops"), view = $("#dots"), all = $$("[data-stop]"), small = Object.assign(document.createElement("canvas"), { width: WIDE, height: TALL }), g = small.getContext("2d", { willReadFrequently: true }), big = view.getContext("2d"); let at = -1, picked = false, from = 0;
// Round dots, one for each LED, as sharp as the screen. The dark ones are there too.
const paint = cols => {
  const S = view.width / WIDE, d = g.getImageData(0, 0, WIDE, TALL).data, R = S * 0.4, dot = (x, y) => { big.moveTo((x + 0.5) * S + R, (y + 0.5) * S); big.arc((x + 0.5) * S, (y + 0.5) * S, R, 0, 7); }, by = { "#1f1814": [] };
  for (let y = 0; y < TALL; y++) for (let x = 0; x < WIDE; x++) { const i = (y * WIDE + x) * 4, k = x < cols && d[i] + d[i + 1] + d[i + 2] > 60 ? `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` : "#1f1814"; (by[k] ??= []).push([x, y]); }
  big.fillStyle = "#050404"; big.fillRect(0, 0, view.width, view.height); for (const k in by) { big.fillStyle = k; big.beginPath(); for (const [x, y] of by[k]) dot(x, y); big.fill(); }
};
const wipe = now => { from ||= now; const k = calm ? 1 : Math.min(1, (now - from) / 380); paint(WIDE * k); if (k < 1) requestAnimationFrame(wipe); else from = 0; };
const go = i => { if (i === at) return; at = i; path.dataset.at = i; all.forEach((b, k) => { b.ariaPressed = k === i; }); put($("#dots-say"), all[i].dataset.say); draw[i](g); if (from) from = 0; else requestAnimationFrame(wipe); };
const size = () => { const w = Math.round(view.clientWidth * Math.min(3, devicePixelRatio)); if (w && view.width !== w) { view.width = w; view.height = Math.round(w / 4); if (at >= 0) paint(WIDE); } };
$(".dots").hidden = false; size(); addEventListener("resize", size);
path.addEventListener("click", e => { const b = e.target.closest("[data-stop]"); if (b) { picked = true; go(+b.dataset.stop); } });
path.addEventListener("keydown", e => { const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!by || !e.target.closest("[data-stop]")) return; e.preventDefault(); picked = true; const i = (at + by + 5) % 5; all[i].focus(); go(i); });
// The scroll carries it from stop to stop, until somebody picks one. The dashes in the cable run with the scroll too.
const dash = $(".path ol i");
often(() => { const r = path.getBoundingClientRect(), H = innerHeight, y = r.top + view.offsetHeight / 2; dash.style.setProperty("--run", scrollY * 0.35 % 22 + "px"); if (!picked) go(Math.min(4, Math.floor(part(H * 0.72, H * 0.24, y) * 5))); });
for (const e of $$(".path .tip")) e.hidden = false;
