// The Morse key on /contact/. It sends my call, or whatever you tap. The lever, the tone, the cable, the lamp and the letters all follow one thing: is the key down?
import { $, $$, calm, data, ksw } from "./ui.js";
import { ear, strokes } from "./morse.js";

const UNIT = 70, SPEED = 1.7, { call, width, height, turn, pivot, thick, cable } = data;   // 70 ms for a dot is 17 words a minute. The dots run 1.7 of the picture's pixels in each ms
const key = $("#key"), send = $("#send"), mute = $("#mute"), heard = $("#heard"), code = $("#code"), status = $("#keysay"), lit = $("#lamp .lit"), [, shade, lever] = $$(".bench img"), run = $("#run"), g = run.getContext("2d");
const idle = code.textContent;
$$("#key,#ctl,#how,main .cp").forEach(e => { e.hidden = false; });
for (const e of [lever, shade]) e.style.transformOrigin = pivot.map(v => v + "%").join(" ");

/* ── The tone. There is no sound, and nothing that could make one, before the first press ── */
let air, tone, silent = false, rest;
const sound = on => {
  if (on && !silent) {
    if (!air) { air = new AudioContext(); const o = air.createOscillator(); tone = air.createGain(); tone.gain.value = 0; o.frequency.value = 600; o.connect(tone).connect(air.destination); o.start(); }
    wake();
  }
  if (!tone) return;
  tone.gain.setTargetAtTime(on && !silent ? 0.12 : 0, air.currentTime, 0.004);   // a tone that starts at once clicks
  clearTimeout(rest); if (!on) rest = setTimeout(() => air.suspend(), 4000);
};
const wake = () => { if (air?.state === "suspended") air.resume(); };   // a phone only allows it when the finger goes up

/* ── The cable. Each press is a mark that runs through it, and the radio hears it at the other end ── */
const along = [0]; for (let i = 1; i < cable.length; i++) along.push(along[i - 1] + Math.hypot(cable[i][0] - cable[i - 1][0], cable[i][1] - cable[i - 1][1]));
const LONG = along.at(-1), LATE = calm ? 0 : LONG / SPEED;
let marks = [], going = 0, scale = 1;
const at = d => { let i = 1; while (i < along.length - 1 && along[i] < d) i++; const k = (d - along[i - 1]) / (along[i] - along[i - 1]); return [0, 1].map(n => cable[i - 1][n] + (cable[i][n] - cable[i - 1][n]) * k); };
const fit = () => { const w = Math.round(run.clientWidth * devicePixelRatio); if (run.width !== w) { run.width = w; run.height = Math.round(w * height / width); } scale = w / width; };
const draw = now => {
  fit(); g.setTransform(scale, 0, 0, scale, 0, 0); g.clearRect(0, 0, width, height); if (calm) return;
  g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#fff4e6"; g.lineWidth = thick * 0.4;
  for (const { from, to } of marks) {
    // The round ends stick out, so the line is that much shorter.
    const cap = thick * 0.2, a = Math.max(cap, to ? (now - to) * SPEED + cap : cap), b = Math.min(LONG, (now - from) * SPEED - cap); if (b < a) continue;
    g.beginPath(); g.moveTo(...at(a)); cable.forEach((q, i) => { if (along[i] > a && along[i] < b) g.lineTo(...q); }); g.lineTo(...at(b)); g.stroke();
  }
};
const glow = on => { lit.classList.toggle("on", on); };
const step = now => {
  now = performance.now(); let on = false;
  for (const m of marks) {
    if (!m.in && now - m.from >= LATE) { m.in = true; hear(m); }
    if (m.in && !(m.to && now - m.to >= LATE)) on = true; else if (m.in && !m.out) { m.out = true; heardAll(m, now); }
  }
  marks = marks.filter(m => !m.out); glow(on && !calm); quiet(now); draw(now);
  going = marks.length || hand.code || space ? requestAnimationFrame(step) : 0; if (!going) fall();
};
const wakeCable = () => { going ||= requestAnimationFrame(step); };

/* ── The key goes down, the key comes up ── */
let down = null;
const press = (on, more) => {
  if (on === !!down) return; const now = performance.now();
  if (on) marks.push(down = { from: now, ...more }); else { down.to = now; down = null; }
  lever.style.transform = on ? `matrix(${turn},0,0)` : ""; shade.style.transform = on ? "matrix(1.04,-.012,0,1,0,0)" : "";
  sound(on); wakeCable();
};

/* ── What the radio makes of it ── */
const dots = c => [...c].map(s => s === "." ? "•" : "—").join(" "), hand = ear();
let mine = false, text = "", last = 0, space = false;   // mine: the visitor has the key, and not the button
const lines = (a, b) => { heard.replaceChildren(a, b && Object.assign(document.createElement("i"), { textContent: b }) || ""); };
const hear = m => { if (m.i !== undefined) { lines(call.slice(0, m.i + 1), call.slice(m.i + 1)); code.textContent = dots(m.code); } };
const heardAll = (m, now) => { last = now; if (m.i === undefined) code.textContent = dots(hand.press(m.to - m.from)); };
// A letter is over after a short silence, and a word after a longer one.
const quiet = now => {
  if (!mine || marks.length) return; const [short, long] = hand.wait();
  if (hand.code && now - last > short) { text = (text + hand.done()).slice(-call.length); lines(text); space = true; if (text.endsWith("K2KSW")) status.textContent = "That's my call."; }
  else if (space && !hand.code && now - last > long) { space = false; text = (text + " ").slice(-call.length); }
};
const fall = () => { if (mine || timer) return; code.textContent = idle; };

/* ── The button sends my call ── */
let timer = 0;
const stop = () => { clearTimeout(timer); timer = 0; if (down?.i !== undefined) press(false); send.textContent = "Send it"; };
const start = () => {
  mine = false; text = ""; hand.code = ""; space = false; marks = []; status.textContent = ""; send.textContent = "Stop it"; lines("", call);
  const edges = strokes(call).flatMap(([a, b, i, c]) => [[a, true, { i, code: c }], [b, false]]), zero = performance.now() + 60;
  const next = () => {
    const e = edges.shift(); if (!e) { timer = setTimeout(() => { stop(); status.textContent = "That's me, calling anybody who's listening."; code.textContent = idle; }, LATE + 150); return; }
    timer = setTimeout(() => { press(e[1], e[2]); next(); }, Math.max(0, zero + e[0] * UNIT - performance.now()));
  }; next();
};
send.addEventListener("click", () => { wake(); if (!timer) return start(); stop(); marks = []; lines(call); code.textContent = idle; });
mute.addEventListener("click", () => { silent = !silent; mute.textContent = silent ? "Unmute it" : "Mute it"; sound(!!down); });

/* ── The visitor's own hand: a mouse, a finger, or the space bar when the key has the focus ── */
const take = () => { if (timer) stop(); if (!mine) { mine = true; marks = []; text = ""; hand.code = ""; lines(""); code.textContent = ""; status.textContent = ""; } press(true); };
const leave = () => { if (down && down.i === undefined) press(false); wake(); };
key.addEventListener("pointerdown", e => { if (e.button) return; key.setPointerCapture(e.pointerId); take(); });
for (const t of ["pointerup", "pointercancel", "lostpointercapture", "blur"]) key.addEventListener(t, leave);
key.addEventListener("contextmenu", e => e.preventDefault());   // a long press is a dash
const bar = e => e.key === " " || e.key === "Enter";
key.addEventListener("keydown", e => { if (!bar(e)) return; e.preventDefault(); if (!e.repeat) take(); });
key.addEventListener("keyup", e => { if (bar(e)) { e.preventDefault(); leave(); } });
// The hint says that the space bar works, so it also does before the key has the focus, as long as the key is in view and nothing else wants it.
const free = e => e.key === " " && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("a,button,input,textarea,select,summary,[popover]") && !document.querySelector(":popover-open") && (r => r.top >= 0 && r.top + r.height / 2 < innerHeight)(key.getBoundingClientRect());
addEventListener("keydown", e => { if (!free(e)) return; e.preventDefault(); if (!e.repeat) take(); });
addEventListener("keyup", e => { if (e.key === " " && e.target !== key && down) leave(); });
key.addEventListener("click", e => { if (!e.detail && !down) { take(); setTimeout(leave, 90); } });   // a screen reader only clicks
// Nothing goes on where nobody sees it.
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (timer) { stop(); lines(call); code.textContent = idle; } leave(); air?.suspend(); } });
ksw.cmds["73"] = () => send.click();
addEventListener("resize", () => { if (going) fit(); });
