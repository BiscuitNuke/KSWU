// The plane in its row: it has the shape of an airliner, and its whole outline reads on black and on the orange of a row under the mouse, from each side.
import { HOME, visit } from "./lib.mjs";
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, PAGES = { black: [7, 6, 6], orange: [242, 133, 13] };
export default async browser => {
  if (!HOME) return null; const problems = [], { p, c, faults } = await visit(browser, ""), at = "#work [data-ob=flight-wall]"; await p.locator(at).evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await p.waitForFunction(() => document.querySelector("#work .live, #work.live"), null, { timeout: 60000 });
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
  if (widest < 0.75) problems.push(`the plane takes only ${(widest * 100).toFixed(0)}% of the width of its place`); faults.forEach(f => problems.push(f)); await c.close(); return problems;
};
