// How much a visitor has to download. Sizes are after compression.
// A page with a scene may have 190 KB of script, as the shared engine alone is near 180.
import { readFileSync, readdirSync, statSync } from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { HOME, PAGES, name, size, visit } from "./lib.mjs";
const KB = 1024, gz = f => zlib.gzipSync(readFileSync(f)).length, files = d => readdirSync(d).flatMap(f => { const p = path.join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; });
export default async browser => {
  const problems = [], over = (what, n, max) => { if (n > max * KB) problems.push(`${what} is ${(n / KB).toFixed(1)} KB. The limit is ${max} KB`); };
  for (const url of PAGES) {
    over(`the HTML of /${name(url)}`, gz(path.join("out", url.endsWith(".html") ? url : url + "index.html")), { "detections/": 24, "matrix/": 17 }[url] ?? 15);   // the logic and a sample of each rule, and the links to the rules
    const seen = new Set(), { p, c } = await visit(browser, url, { world: false, viewport: size("390x844") }); const add = u => { if (/\.js$/.test(u)) seen.add(new URL(u).pathname); };
    const all = () => p.evaluate(() => performance.getEntriesByType("resource").map(r => r.name)); (await all()).forEach(add); const first = [...seen].reduce((n, u) => n + gz("out" + u), 0); over(`the script of /${name(url)} before the 3D`, first, 8);
    if (await p.locator("#world").count()) { await p.locator("#cmd").fill("3d"); await p.keyboard.press("Enter"); await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 60000 }); (await all()).forEach(add); over(`all script of /${name(url)}`, [...seen].reduce((n, u) => n + gz("out" + u), 0), url === "" ? 200 : 190); }
    await c.close();
  }
  for (const f of files("src/k/img").filter(f => /still-/.test(f))) over(f, statSync(f).size, 60);
  if (HOME) { const { p, c } = await visit(browser, "", { world: false, viewport: size("390x844") }), tall = await p.evaluate(() => document.documentElement.scrollHeight / 844); if (tall > 14.7) problems.push(`home is ${tall.toFixed(1)} phone screens. The limit is 14.7`); await c.close(); }
  return problems;
};
