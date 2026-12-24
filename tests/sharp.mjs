// The 3D is as sharp as the text on a screen with two pixels for each pixel of the page, and so are the pictures that stand in for it.
// The software drawing here is slow, so the page gets made-up frame times, and is told that there is a graphics chip.
import { existsSync } from "node:fs"; import { BASE, HOME, size } from "./lib.mjs";
const story = () => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, o) { const g = /webgl/.test(kind) ? real.call(this, kind, { ...o, failIfMajorPerformanceCaveat: false }) : real.call(this, kind, o); if (g && /webgl/.test(kind) && !g.told) { g.told = true; const ask = g.getParameter; g.getParameter = function (n) { return n === 0x9246 ? "A real chip" : ask.call(this, n); }; } return g; };
  const raf = requestAnimationFrame.bind(window); let t = 1000, last = -1, n = 0; window.step = n => n % 5 ? 16 : 400; window.frames = () => n;   // while the scenes are built, each fifth frame is a long one
  window.requestAnimationFrame = f => raf(x => { if (x !== last) { last = x; t += window.step(++n); } f(t); });
};
const ratio = p => p.evaluate(() => document.getElementById("world").width / document.documentElement.clientWidth);
export default async browser => {
  const problems = [], bad = x => problems.push(x); if (!HOME) return null;

  /* The rule by itself, with a made-up clock. */
  if (!existsSync("src/k/pace.js")) bad("there is no src/k/pace.js"); else {
    const { pacer } = await import("../src/k/pace.js"), run = (ms, dt, p = pacer(), top = 2) => { p.fit(top); const seen = []; let n = 0; for (let t = 0; t < ms; n++) { const d = dt(n, p); t += d; if (p.frame(d)) seen.push([Math.round(t / 1000), p.worn ? "worn" : p.ratio]); } return { p, seen }; }, say = r => r.seen.map(([t, x]) => `${x} at ${t} s`).join(", ") || "no change";
    for (const [what, dt] of [["long frames while it loads", n => n % 6 ? 16 : 400], ["30 frames a second", () => 33.4], ["one frame of 1.4 s", n => n === 50 ? 1400 : 8]]) { const r = run(20000, dt); if (r.seen.length) bad(`${what}: ${say(r)}`); }
    const slow = run(12000, () => 80); if (slow.seen.map(x => x[1]).join() !== "1.5,1,worn") bad(`a slow machine goes ${say(slow)}, not 1.5, 1, worn`); const back = run(60000, () => 16, slow.p); if (back.p.ratio !== 2 || back.p.worn) bad(`after a calm minute it is at ${back.p.ratio}: ${say(back)}`);
    const edge = run(600000, (n, p) => p.ratio === 2 ? 60 : 16); if (edge.seen.length > 16) bad(`a machine that is too slow for 2 changes ${edge.seen.length} times in ten minutes`); if (edge.p.ratio < 1.5) bad("a machine that can do 1.5 ends below it");
    const phone = run(20000, (n, p) => p.ratio === 2 ? 30 : 16, pacer(true)); if (phone.seen[0]?.[1] !== 1.5 || phone.seen[0][0] > 4) bad(`a phone that is a little slow goes ${say(phone)}, not to 1.5 at once`);
    const saver = run(30000, () => 33.4, pacer(true)); if (saver.p.ratio !== 2 || saver.p.worn || saver.seen.length !== 2) bad(`a phone that saves power goes ${say(saver)}, and it should end at 2`);
    const one = run(12000, () => 16, pacer(), 1); if (one.p.ratio !== 1) bad(`a screen with one pixel per pixel gets ${one.p.ratio}`);
    for (const [w, h, d, want] of [[2560, 1440, 2, 2], [390, 844, 3, 2], [3840, 2160, 2, 1.39]]) { const p = pacer(); p.fit(d, w, h); if (Math.abs(p.ratio - want) > 0.01) bad(`${w}x${h} on a screen of ${d}: ${p.ratio.toFixed(2)}, not ${want}`); }
  }

  /* The page: full sharpness after a load with long frames, and down and up again on a machine that is slow for a while. */
  for (const s of ["1280x800", "390x844"]) {
    const c = await browser.newContext({ viewport: size(s), deviceScaleFactor: 2 }), p = await c.newPage(); await p.addInitScript(story); await p.goto(BASE); await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 180000 });
    await p.waitForFunction(() => window.ksw.stats().scenes.length && window.frames() > 60, null, { timeout: 400000 }); const r = await ratio(p); if (r < 1.99) bad(`${s}: after the load the 3D has ${r.toFixed(2)} pixels for each pixel of the page, not 2`); await c.close();
  }
  { const c = await browser.newContext({ viewport: size("390x500"), deviceScaleFactor: 2 }), p = await c.newPage(); await p.addInitScript(story); await p.addInitScript(() => { window.step = () => 16; }); await p.goto(BASE); await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 180000 });
    // The checks have no scene in view, so the frames are quick here.
    await p.evaluate(() => { const e = [...document.querySelectorAll(".chk")].at(-2); scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: "instant" }); });
    const goes = async (dt, to, what) => { await p.evaluate(dt => { window.step = () => dt; }, dt); const ok = await p.waitForFunction(to => Math.abs(document.getElementById("world").width / document.documentElement.clientWidth - to) < 0.01, to, { timeout: 90000 }).then(() => true, () => false); if (!ok) bad(`${what}: the 3D stays at ${(await ratio(p)).toFixed(2)}, not ${to}`); };
    await goes(16, 2, "at first"); await goes(80, 1.5, "slow for a while"); await goes(80, 1, "slow for longer"); await goes(34, 1.5, "calm again"); await goes(34, 2, "calm for longer"); await c.close(); }

  /* Each picture has two pixels for each pixel that it covers. */
  for (const s of ["1280x800", "390x844"]) { const c = await browser.newContext({ viewport: size(s), deviceScaleFactor: 2, reducedMotion: "reduce" }), p = await c.newPage(); await p.goto(BASE);
    for (const x of await p.evaluate(async () => { const out = []; for (const i of document.querySelectorAll(".box img,.ob img")) { i.loading = "eager"; await i.decode().catch(() => {}); if (/\.svg/.test(i.currentSrc)) continue; const r = i.getBoundingClientRect(), k = Math[getComputedStyle(i).objectFit === "cover" ? "max" : "min"](r.width / i.naturalWidth, r.height / i.naturalHeight), share = 1 / k; const least = /still-dots\./.test(i.currentSrc) ? 1.3 : 1.97;   /* 8,000 dots over the whole width are too heavy at 2 */ if (share < least) out.push(`${i.currentSrc.split("/").slice(-2).join("/")} has ${share.toFixed(2)} pixels for each pixel of the page, not 2`); } return out; })) bad(`${s}: ${x}`); await c.close(); }
  return problems;
};
