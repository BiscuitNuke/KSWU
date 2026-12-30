// The small objects in the rows of Home.
// Clover hops when somebody comes to her row, then sits as still as before. With less motion she only sits.
// The plane in its row: it has the shape of an airliner, and its whole outline reads on black and on the orange of a row under the mouse, from each side.
import { HOME, visit } from "./lib.mjs";
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, PAGES = { black: [7, 6, 6], orange: [242, 133, 13] };
// The rows are there once their scene is built and drawn. On a slow machine that takes some seconds.
const live = p => p.waitForFunction(() => { dispatchEvent(new Event("scroll")); return document.querySelector("#work .live, #work.live"); }, null, { timeout: 90000 });
export default async browser => {
  if (!HOME) return null; const problems = [], { p, c, faults } = await visit(browser, ""), at = "#work [data-ob=flight-wall]"; await p.locator(at).evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await live(p);
  const read = () => p.evaluate(at => new Promise(done => { const ask = f => { dispatchEvent(new Event("scroll")); requestAnimationFrame(f); }; ask(() => ask(() => { const w = document.getElementById("world"), k = w.width / document.documentElement.clientWidth, r = document.querySelector(at).getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height), g = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d"); g.drawImage(w, Math.round(r.left) * k, Math.round(r.top) * k, W * k, H * k, 0, 0, W, H); done({ W, H, d: [...g.getImageData(0, 0, W, H).data] }); })); }), at);
  const box = await p.locator(at).boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2, STEP = 45; let widest = 0;
  for (let turn = 0; turn < 7; turn++) {
    if (turn) { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + STEP, y, { steps: 2 }); await p.waitForTimeout(120); await p.mouse.up(); } await p.waitForTimeout(400);
    const { W, H, d } = await read(), on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 200, px = []; let x0 = W, x1 = 0, n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) px.push([...d.slice((y * W + x) * 4, (y * W + x) * 4 + 3)]); }
    if (!px.length) { problems.push(`side ${turn}: there is no plane`); continue; } widest = Math.max(widest, (x1 - x0) / W);
    for (const [name, page] of Object.entries(PAGES)) { const b = lum(page), good = px.filter(q => { const a = lum(q); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 1.5; }).length / px.length; if (good < 0.85) problems.push(`side ${turn}: only ${(good * 100).toFixed(0)}% of the plane's outline reads on ${name}`); }
    if (n / (W * H) > 0.3) problems.push(`side ${turn}: it is a lump, as it fills ${(n / W / H * 100).toFixed(0)}% of its place`);
  }
  if (widest < 0.75) problems.push(`the plane takes only ${(widest * 100).toFixed(0)}% of the width of its place`); faults.forEach(f => problems.push(f)); await c.close();
  for (const motion of [true, false]) {
    const { p, c } = await visit(browser, "", { motion }), cat = p.locator("#work [data-ob=hambot]"); await cat.evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await live(p); await p.waitForTimeout(4000);
    // Her highest point, in px from the top of her place, each time that a frame is drawn. The place is taken with room above it, as she jumps out of it a little.
    const top = ms => cat.evaluate((e, ms) => new Promise(done => { const all = [], end = performance.now() + ms, f = () => { dispatchEvent(new Event("scroll")); const w = document.getElementById("world"), k = w.width / document.documentElement.clientWidth, r = e.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height) + 14, g = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d"); g.drawImage(w, r.left * k, (r.top - 14) * k, W * k, H * k, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, i = d.findIndex((v, i) => i % 4 === 3 && v > 200); if (i > 0) all.push(Math.floor(i / 4 / W)); performance.now() < end ? requestAnimationFrame(f) : done(all); }; requestAnimationFrame(f); }), ms);
    // A slow machine can miss the top of a hop, so she may try a few times.
    const was = (await top(300)).at(-1), box = await cat.boundingBox(); let high = 0;
    for (let i = 0; i < 5 && (motion ? high < 6 : !i); i++) { await p.mouse.move(2, 2); await p.waitForTimeout(1500); const seen = top(2800); await p.waitForTimeout(150); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); high = Math.max(high, was - Math.min(...await seen)); }
    await p.waitForTimeout(1500); const after = await top(600), who = motion ? "Clover" : "Clover with less motion";
    if (motion && high < 6) problems.push(`${who} hops only ${high} px`); if (!motion && high > 4) problems.push(`${who} hops`); if (!after.length || Math.max(...after) - Math.min(...after) > 1) problems.push(`${who} doesn't sit still after it`); await c.close();
  }
  // The jar, N2, the server and the processor stand still, open when somebody comes, and shut again. With less motion they wait for the keyboard.
  const shot = (p, at) => p.evaluate(at => new Promise(done => { const ask = f => { dispatchEvent(new Event("scroll")); requestAnimationFrame(f); }; ask(() => ask(() => { const w = document.getElementById("world"), k = w.width / document.documentElement.clientWidth, r = document.querySelector(at).getBoundingClientRect(), g = Object.assign(document.createElement("canvas"), { width: 70, height: 60 }).getContext("2d"); g.drawImage(w, r.left * k, r.top * k, r.width * k, r.height * k, 0, 0, 70, 60); done([...g.getImageData(0, 0, 70, 60).data]); })); }), at), apart = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 3] - b[i + 3]) > 60) n++; return n / (a.length / 4); };
  for (const motion of [true, false]) {
    const { p, c } = await visit(browser, "", { motion }), run = ms => p.evaluate(ms => new Promise(done => { const end = performance.now() + ms, f = () => { dispatchEvent(new Event("scroll")); performance.now() < end ? requestAnimationFrame(f) : done(); }; f(); }), ms), wait = motion ? 1000 : 300;
    for (const id of ["honeypot", "raskal", "hamlab", "raskalai"]) {
      const at = `#work [data-ob=${id}]`, e = p.locator(at), who = `${id}${motion ? "" : " with less motion"}`; await p.mouse.move(2, 2); await e.evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await live(p); await run(wait * 2); const shut = await shot(p, at); await run(300); if (apart(shut, await shot(p, at)) > 0) problems.push(`${who} moves while nobody is there`);
      const b = await e.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); let far = 0; for (let i = 0; i < 14 && far < 0.03; i++) { await run(wait / 2); far = apart(shut, await shot(p, at)); } if (motion && far < 0.03) problems.push(`${who} stays shut under the mouse`); const under = await shot(p, at);
      if (!motion) { await p.mouse.move(2, 2); await p.locator("#work .row", { has: p.locator(`[data-ob=${id}]`) }).focus(); await run(wait); if (apart(under, await shot(p, at)) < 0.008) problems.push(`${who} stays shut for the keyboard, or opens under the mouse`); await p.evaluate(() => document.activeElement.blur()); await run(wait); }
      await p.mouse.move(2, 2); let left = 1; for (let i = 0; i < 20 && left > 0.002; i++) { await run(wait / 2); left = apart(shut, await shot(p, at)); } if (left > 0.002) problems.push(`${who} doesn't shut again: ${(left * 100).toFixed(1)}% of it is different`);
    }
    await c.close();
  }
  return problems;
};
