// The font files hold only the characters that the site uses. A character that isn't in them falls back to another font, so it looks wrong.
import { readFileSync, readdirSync } from "node:fs"; import { BASE, PAGES, name } from "./lib.mjs";
export default async browser => {
  const problems = [], chars = new Set(); for (const m of readFileSync("scripts/fonts.sh", "utf8").match(/^CHARS="([^"]+)"/m)[1].split(",")) { const [a, b] = m.slice(2).split("-").map(x => parseInt(x, 16)); for (let i = a; i <= (b || a); i++) chars.add(String.fromCodePoint(i)); }
  // What the scripts say later isn't on the page yet, so read it from the files. Comments don't count.
  for (const f of readdirSync("src/k").filter(f => f.endsWith(".js"))) { const text = readFileSync("src/k/" + f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/ .*$/gm, ""), out = [...new Set(text)].filter(x => !/\s/.test(x) && !chars.has(x)); if (out.length) problems.push(`src/k/${f}: ${out.join(" ")} not in the fonts. Add it in scripts/fonts.sh`); }
  const c = await browser.newContext({ reducedMotion: "reduce" }), p = await c.newPage();
  for (const url of PAGES) { await p.goto(BASE + url); const text = await p.evaluate(() => { const w = document.createTreeWalker(document.body, 4); let s = ""; while (w.nextNode()) if (!w.currentNode.parentElement.closest("script,style")) s += w.currentNode.data; return s; }); const out = [...new Set(text)].filter(x => !/\s/.test(x) && !chars.has(x)); if (out.length) problems.push(`/${name(url)}: ${out.join(" ")} not in the fonts. Add it in scripts/fonts.sh`);
    const used = await p.evaluate(() => document.fonts.ready.then(() => [...document.fonts].filter(f => f.status === "error").map(f => f.family))); used.forEach(f => problems.push(`/${name(url)}: the font ${f} didn't load`)); }
  await c.close(); return problems;
};
