// axe on both pages, phone and laptop, with every fold open. Also: no tap target under 24 px, no text under 13 px.
import AxeBuilder from "@axe-core/playwright"; import { PAGES, size, visit } from "./lib.mjs";
export default async browser => {
  const problems = [];
  for (const url of PAGES) for (const s of ["390x844", "1280x800"]) {
    const { p, c } = await visit(browser, url, { viewport: size(s), bypassCSP: true }); await p.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; })); await p.locator("#menu").click();
    const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze(); r.violations.forEach(v => problems.push(`${url} ${s}: ${v.id} x${v.nodes.length} at ${v.nodes[0].target}`));
    (await p.evaluate(() => { const bad = []; for (const e of document.querySelectorAll("a,button,input,summary")) { const q = e.getBoundingClientRect(); if (q.width && q.height < 24 && !e.closest("p,.foot")) bad.push(`small target: ${e.textContent.trim().slice(0, 24)}`); } const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (w.currentNode.data.trim() && !e.closest("script,style,[aria-hidden=true]") && parseFloat(getComputedStyle(e).fontSize) < 13) bad.push(`small text: ${w.currentNode.data.trim().slice(0, 24)}`); } return bad; })).forEach(x => problems.push(`${url} ${s}: ${x}`)); await c.close();
  }
  return problems;
};
