// Each object reads against the page behind it. This walks the outline of what was drawn: 85% of it needs a contrast of 1.6 to 1 or more.
import { PAGES, name, scenes, show, visit } from "./lib.mjs"; import { behind, grab } from "./pixels.mjs";
const lum = (d, i) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]); }, ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export default async browser => {
  const problems = []; let looked = 0;
  // At night the desk PC on Home is shut down and darker. So look at that page at noon and at night, whatever time it is here.
  for (const [url, when] of PAGES.flatMap(u => u ? [[u]] : [[u, "2026-12-22T17:00:00Z"], [u, "2026-12-23T04:30:00Z"]])) {
    const { p, c } = await visit(browser, url, { at: when }), all = await scenes(p);
    for (const id of when?.includes("T04") ? ["#me"] : all) {
      await show(p, id); const { w, h, d } = await grab(p, id), page = await behind(p, id); looked++; if (page.w !== w || page.h !== h) { problems.push(`/${name(url)} ${id}: the two pictures don't have the same size`); continue; }
      // A pixel on the outline: solid here, empty next to it. Take the best of the few pixels just inside, as that is the edge that the eye sees.
      const at = (x, y) => (y * w + x) * 4, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[at(x, y) + 3] > 200; let edge = 0, good = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        if (!on(x, y)) continue; const step = STEPS.find(([dx, dy]) => d[at(x - dx, y - dy) + 3] <= 60); if (!step) continue;
        const [dx, dy] = step, back = lum(page.d, at(x - dx, y - dy)); edge++; let best = 0; for (let k = 0; k < 5; k++) if (on(x + dx * k, y + dy * k)) best = Math.max(best, ratio(lum(d, at(x + dx * k, y + dy * k)), back)); if (best >= 1.6) good++;
      }
      const share = good / edge; console.log(`     /${name(url)} ${id}: ${edge ? `${(share * 100).toFixed(0)}% of the outline reads${when?.includes("T04") ? " at night" : ""}` : "no outline, as nothing in it is solid"}`); if (edge && share < 0.85) problems.push(`/${name(url)} ${id}: only ${(share * 100).toFixed(0)}% of the outline reads against the page`);
    }
    await c.close();
  }
  return looked ? problems : null;
};
