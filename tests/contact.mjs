// The Morse key on /contact/: is the code right, does the key move with a mouse, a finger and the space bar, and is it quiet until somebody presses it?
import { ear, strokes } from "../src/k/morse.js"; import { profile } from "../lib/profile.ts"; import { PAGES, size, visit } from "./lib.mjs";
// Written down again from ITU-R M.1677, as a table can't check itself.
const TABLE = { C: "-.-.", Q: "--.-", D: "-..", E: ".", K: "-.-", 2: "..---", S: "...", W: ".--" }, CALL = `CQ CQ DE ${profile.callsign} K`;
/** Turns presses back into text by the length of each press and each silence, in units. */
const read = ups => { const word = c => Object.keys(TABLE).find(l => TABLE[l] === c) || `(${c})`; let out = "", c = "", was; for (const [a, b] of ups) { if (was !== undefined) { const gap = a - was; if (gap > 2) { out += word(c); c = ""; } if (gap > 5) out += " "; } c += b - a > 2 ? "-" : "."; was = b; } return out + word(c); };
const spy = () => {
  const made = window.made = { air: 0, on: [] }, Real = window.AudioContext, ramp = AudioParam.prototype.setTargetAtTime; window.AudioContext = class extends Real { constructor(...a) { super(...a); made.air++; } };
  AudioParam.prototype.setTargetAtTime = function (v, ...a) { made.on.push(v); return ramp.call(this, v, ...a); }; const raf = window.requestAnimationFrame; window.frames_ = 0; window.requestAnimationFrame = f => { window.frames_++; return raf(f); };
};
export default async browser => {
  if (!PAGES.includes("contact/")) return null; const problems = [], bad = x => problems.push(x);
  // The code and its timing, without a browser.
  for (const t of [profile.callsign, CALL]) { const got = read(strokes(t)); if (got !== t) bad(`"${t}" goes out as "${got}"`); }
  for (const [a, b] of strokes(CALL)) if (![1, 3].includes(b - a)) bad(`a press of ${b - a} units`); for (const [i, [a]] of strokes(CALL).entries()) if (i && ![1, 3, 7].includes(a - strokes(CALL)[i - 1][1])) bad(`a silence of ${a - strokes(CALL)[i - 1][1]} units`);
  if (strokes("PARIS").at(-1)[1] + 7 !== 50) bad("the word PARIS isn't 50 units long, so the speed is wrong");
  // A hand at 8 to 17 words a minute, and not a steady one.
  for (const unit of [150, 130, 110, 90, 70]) { const e = ear(); let out = "", was; strokes(profile.callsign).forEach(([a, b], i) => { if (was !== undefined && (a - was) * unit * (a - was > 2 ? 1 : 1.12) > e.wait()[0]) out += e.done(); e.press((b - a) * unit * [1, 0.85, 1.12][i % 3]); was = b; }); out += e.done(); if (out !== profile.callsign) bad(`a hand with dots of ${unit} ms sends ${profile.callsign}, and the page reads ${out}`); }

  const open = async (s, more = {}) => { const c = await browser.newContext({ viewport: size(s), ...more }), p = await c.newPage(); await p.addInitScript(spy); p.on("pageerror", e => bad(`${s}: script error: ${e.message}`)); const { BASE } = await import("./lib.mjs"); await p.goto(BASE + "contact/"); await p.waitForSelector("#key:not([hidden])"); return { p, c }; };
  const lever = p => p.evaluate(() => document.querySelectorAll(".bench img")[2].style.transform), ink = p => p.evaluate(() => { const c = document.getElementById("run"), d = c.width && c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; if (d) for (let i = 3; i < d.length; i += 4) if (d[i] > 100) n++; return n; });
  {
    const { p, c } = await open("1280x800"); await p.waitForTimeout(600); const f = await p.evaluate(() => window.frames_); await p.waitForTimeout(700);
    if (await p.evaluate(() => window.made.air)) bad("something can make a sound before the first press"); if (await p.evaluate(() => window.frames_) !== f || await ink(p) || await lever(p)) bad("something moves before the first press");
    // A mouse. The lever is down within 100 ms, the tone is on, and a mark is in the cable.
    const q = await p.locator("#key").boundingBox(); await p.mouse.move(q.x + q.width * 0.15, q.y + q.height * 0.65);
    const wait = p.evaluate(() => new Promise(ok => { const k = document.getElementById("key"); k.addEventListener("pointerdown", () => { const t = performance.now(), l = document.querySelectorAll(".bench img")[2], f = () => l.style.transform ? ok(performance.now() - t) : setTimeout(f); f(); }, { once: true }); }));
    await p.mouse.down(); const ms = await wait; if (ms > 100) bad(`the lever takes ${Math.round(ms)} ms to go down`); await p.waitForTimeout(420); const m = await lever(p); if (!/^matrix/.test(m)) bad("the lever doesn't go down with a mouse");
    const knob = await p.evaluate(() => { const l = document.querySelectorAll(".bench img")[2], a = l.getBoundingClientRect(); return a.width; }); if (!knob) bad("the lever has no size"); if (await ink(p) < 60) bad("no mark runs through the cable"); if (!(await p.evaluate(() => window.made.on)).some(v => v > 0)) bad("a press makes no tone");
    await p.mouse.up(); if (await lever(p)) bad("the lever doesn't come up again"); if (await p.evaluate(() => window.made.on.at(-1)) !== 0) bad("the tone goes on after the key is up");
    await p.waitForFunction(() => document.getElementById("heard").textContent === "T", null, { timeout: 9000 }).catch(async () => bad(`a long press reads as "${await p.locator("#heard").textContent()}", not T`));
    // The space bar, now that the key has the focus. The page must not scroll.
    await p.waitForTimeout(300); await p.keyboard.down(" "); if (!await lever(p)) bad("the space bar doesn't press the key"); await p.waitForTimeout(60); await p.keyboard.up(" "); if (await lever(p)) bad("the key stays down after the space bar"); if (await p.evaluate(() => scrollY)) bad("the space bar scrolls the page");
    await p.waitForFunction(() => /E$/.test(document.getElementById("heard").textContent), null, { timeout: 9000 }).catch(async () => bad(`T and a short press read as "${await p.locator("#heard").textContent()}"`));
    // Muted: the key works, without a tone.
    await p.click("#mute"); const n = await p.evaluate(() => window.made.on.length); await p.mouse.move(q.x + q.width * 0.15, q.y + q.height * 0.65); await p.mouse.down(); await p.waitForTimeout(60); await p.mouse.up(); if ((await p.evaluate(n => window.made.on.slice(n), n)).some(v => v > 0)) bad("it makes a tone, and it is muted"); if (await p.locator("#mute").textContent() !== "Unmute it") bad("the mute button doesn't say how to get the sound back");
    // Then it holds still again.
    await p.waitForTimeout(3500); const g = await p.evaluate(() => window.frames_); await p.waitForTimeout(500); if (await p.evaluate(() => window.frames_) !== g) bad("the page keeps drawing after the last press"); await c.close();
  }
  {
    // The button sends the call. Read it back from the lever, as if somebody watched it.
    const { p, c } = await open("1280x800"); await p.evaluate(() => { const l = document.querySelectorAll(".bench img")[2], out = window.ups = []; new MutationObserver(() => { const now = performance.now(); if (l.style.transform) out.push([now]); else if (out.length) out.at(-1)[1] = now; }).observe(l, { attributes: true, attributeFilter: ["style"] }); });
    await p.click("#send"); await p.waitForTimeout(5000); const mid = await p.locator("#heard").textContent(); if (mid !== CALL) bad(`in the middle of the call the letters say "${mid}"`); await p.waitForFunction(() => document.getElementById("keysay").textContent, null, { timeout: 30000 });
    const got = read((await p.evaluate(() => window.ups)).map(u => u.map(t => t / 70))); if (got !== CALL) bad(`the lever sends "${got}", not "${CALL}"`); if (await p.locator("#send").textContent() !== "Send it") bad("the button doesn't go back after the call");
    // A second press stops it.
    await p.click("#send"); await p.waitForTimeout(500); await p.click("#send"); await p.waitForTimeout(200); if (await lever(p) || await p.locator("#send").textContent() !== "Send it") bad("the call can't be stopped"); await c.close();
  }
  { const { p, c } = await open("390x844", { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await p.locator("#key").scrollIntoViewIfNeeded(); await p.locator("#key").tap(); await p.waitForFunction(() => document.getElementById("heard").textContent === "E", null, { timeout: 9000 }).catch(async () => bad(`a tap with a finger reads as "${await p.locator("#heard").textContent()}", not E`)); if (await lever(p)) bad("the key stays down after a finger"); await c.close(); }
  { const { p, c } = await open("1280x800", { reducedMotion: "reduce" }); await p.click("#send"); await p.waitForTimeout(900); if (await ink(p)) bad("marks run through the cable, and the visitor asked for less motion"); if (await p.locator("#lamp .on").count()) bad("the lamp blinks, and the visitor asked for less motion"); await c.close(); }
  { const { p, c } = await open("1280x800"); await p.keyboard.down("Space"); await p.waitForTimeout(150); const held = await lever(p); await p.keyboard.up("Space"); await p.waitForTimeout(150); if (!held || await lever(p) || await p.evaluate(() => scrollY)) bad("on a fresh page the space bar doesn't work the key, or it scrolls"); await p.fill("#cmd", "a"); await p.keyboard.press("Space"); if (await p.inputValue("#cmd") !== "a ") bad("the space bar is lost in the command bar"); await c.close(); }
  // The plug ends in the jack, the call fits into the radio, and nothing lies on the letters. No phone number anywhere.
  for (const s of ["320x568", "390x844", "768x1024", "844x390", "900x700", "1280x800", "1440x900", "1920x1080", "2560x1440"]) {
    const { p, c } = await open(s); await p.evaluate(() => document.fonts.ready); for (const x of await p.evaluate(() => {
      const box = e => e.getBoundingClientRect(), q = s => document.querySelector(s), out = [], { cable, width } = JSON.parse(q("#data").textContent), b = box(q(".bench")), jack = box(q(".socket")), r = document.createRange(), radio = box(q(".radio")), lamp = box(q("#lamp"));
      if (Math.abs(b.left + cable.at(-1)[0] / width * b.width - jack.left - jack.width / 2) > 2.5) out.push("the plug isn't over the jack"); if (jack.top > b.bottom || Math.abs(b.bottom - radio.top) > 1) out.push("the plug doesn't reach the jack");
      r.selectNodeContents(q("#heard")); const t = box(r); if (t.right > lamp.left - 4 || t.left < jack.right + 4) out.push(`the call doesn't fit into the radio, ${Math.round(t.right - lamp.left)} px over`); if (box(q("#send")).height < 44) out.push("a button is too low"); return out;
    })) bad(`${s}: ${x}`);
    if (s === "1440x900" && await p.evaluate(() => document.getElementById("send").getBoundingClientRect().bottom > document.getElementById("cli").getBoundingClientRect().top)) bad("on a laptop the button is below the first view");
    const all = await p.content(); if (/\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b|tel:/.test(all)) bad("there is a phone number on the page"); await c.close();
  }
  return problems;
};
