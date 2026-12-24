// What each scene costs in one frame, that the memory doesn't grow, and that nothing is drawn when no scene is in view.
import { PAGES, name, scenes, show, visit } from "./lib.mjs"; import { keepDrawing } from "./pixels.mjs";
const CALLS = 500, TRIANGLES = 100000;
export default async (browser, { app }) => {
  const problems = [];
  for (const url of PAGES) { const { p, c, faults } = await visit(browser, url), ids = await scenes(p); if (!ids.length) { await c.close(); continue; }
    for (const id of ids) await show(p, id);
    const { scenes: all } = await p.evaluate(() => window.ksw.stats()); for (const s of all) { console.log(`     /${name(url)} ${s.id}: ${s.calls} draw calls, ${s.triangles} triangles`); if (s.calls > CALLS) problems.push(`/${name(url)} ${s.id}: ${s.calls} draw calls. The limit is ${CALLS}`); if (s.triangles > TRIANGLES) problems.push(`/${name(url)} ${s.id}: ${s.triangles} triangles. The limit is ${TRIANGLES}`); }
    const memory = []; for (let i = 0; i < 4; i++) { for (const id of ids) { await show(p, id); } memory.push(await p.evaluate(() => { const s = window.ksw.stats(); return s.geometries + s.textures; })); } if (memory.at(-1) > memory[0]) problems.push(`/${name(url)}: the memory grows each time through the page: ${memory.join(", ")}`);
    // Find a place with no scene in it. A page that is all scenes has no such place.
    const free = await p.evaluate(ids => { const boxes = ids.map(i => { const s = document.querySelector(i), b = s.querySelector(".box") || s; return (getComputedStyle(b).position === "sticky" ? s : b).getBoundingClientRect(); }).map(r => [r.top + scrollY, r.bottom + scrollY]); for (let y = 0; y <= document.documentElement.scrollHeight - innerHeight; y += 40) if (boxes.every(([a, b]) => b < y - 420 || a > y + innerHeight + 20)) return y; return -1; }, ids);
    if (free >= 0) { await p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), free); await p.waitForTimeout(1200); const n = () => p.evaluate(() => window.ksw.stats().draws), a = await n(); await keepDrawing(p, 2000); const b = await n(); if (b !== a) problems.push(`/${name(url)}: ${b - a} draws in 2 seconds with no scene in view`); } else console.log(`     /${name(url)}: a scene is always in view, so the test for no draws was left out`);
    faults.forEach(x => problems.push(`/${name(url)}: ${x}`)); await c.close(); }
  return problems;
};
