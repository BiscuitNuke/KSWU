// With scripts off, every headline and paragraph still shows, and nothing that needs a script does. The old pages too, as long as they are here.
import { OLD, PAGES, size, visit } from "./lib.mjs";
export default async browser => {
  const problems = [];
  for (const url of [...PAGES, ...OLD.filter(u => (!u || u.endsWith("/")) && !PAGES.includes(u))]) for (const s of ["390x844", "1280x800"]) {
    const { p, c } = await visit(browser, url, { viewport: size(s), world: false, javaScriptEnabled: false }), bad = x => problems.push(`/${url} ${s}: ${x}`);
    // Text with an opacity of 0 or a mask over it counts as visible for the browser, so look at those too.
    (await p.evaluate(() => [...document.querySelectorAll("h1,h2,h3,main p")].filter(e => {
      if (!e.textContent.trim() || e.closest("dialog,[hidden]") || e.closest("details:not([open])")) return false; if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return true;
      const w = document.createTreeWalker(e, 4); while (w.nextNode()) { const t = w.currentNode; if (!t.data.trim() || t.parentElement.closest("[aria-hidden=true],.sr-only,.vh,.tip[hidden]")) continue; if (!t.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return true; const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(); for (let m = t.parentElement; m && m !== document.body; m = m.parentElement) if (/hidden|clip/.test(getComputedStyle(m).overflowY)) { const k = m.getBoundingClientRect(); if (q.top >= k.bottom - 2 || q.bottom <= k.top + 2) return true; } }
      return false;
    }).map(e => `hidden "${e.textContent.trim().slice(0, 40)}"`))).forEach(bad);
    if (PAGES.includes(url)) {
      for (const sel of ["#cmd", "input[type=range]"]) if (await p.locator(sel).first().isVisible()) bad(`${sel} shows but can't work`);
      await p.locator("#menu").click(); if (!(await p.locator("#site a").first().isVisible())) bad("the Menu needs a script");
    }
    await c.close();
  }
  return problems;
};
