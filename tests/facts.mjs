// Each number and each date on a finished project page comes from lib/profile.ts, from the part about that project. Nobody types a fact by hand.
// A number that the page works out by itself goes in an element with data-count. The feed's numbers go in one with data-feed.
import { BASE, PAGES, name } from "./lib.mjs"; import { projects } from "../lib/profile.ts"; import { groups } from "../lib/site.ts"; import { controls, techniques } from "../lib/attack.ts";
const numbers = text => text.match(/\d[\d,.]*\d|\d/g) || [];
export default async browser => {
  const problems = [], c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); let looked = 0;
  for (const url of PAGES.filter(u => /^(projects\/.|kit)/.test(u))) {
    // /kit/ is made of HamLab, plus the rows of the others.
    const slug = url.split("/")[1], about = slug ? projects.filter(x => x.slug === slug) : projects; if (!about.length) { problems.push(`/${url}: no project with that name in lib/profile.ts`); continue; }
    const known = new Set(numbers(JSON.stringify([about, groups, techniques.filter(t => t.stops?.some(([id]) => controls.find(x => x.id === id)?.project === slug)), projects.map(x => x.name), about.flatMap(x => x.wired || []).map(([to]) => projects.find(x => x.slug === to).dates)])));   // the rows at the end say since when those projects run
    await p.goto(BASE + url); looked++;
    const text = await p.evaluate(() => { const w = document.createTreeWalker(document.querySelector("main"), 4), out = []; while (w.nextNode()) if (!w.currentNode.parentElement.closest("script,style,[data-count],[data-feed],figcaption b")) out.push(w.currentNode.data); return out; });
    for (const t of text) for (const n of numbers(t)) if (!known.has(n)) problems.push(`/${name(url)}: ${n} in "${t.trim().slice(0, 60)}" is not in lib/profile.ts`);
  }
  await c.close(); return looked ? problems : null;
};
