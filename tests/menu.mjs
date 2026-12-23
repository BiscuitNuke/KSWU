// The Menu, by finger, mouse and key, from a small phone to a wide screen. Then again with 60 more projects than the site has.
import { PAGES, size, visit } from "./lib.mjs";
const SIZES = ["320x568", "390x844", "844x390", "905x600", "1440x900", "2560x1440"];
export default async browser => {
  const problems = [];
  for (const url of PAGES) for (const s of SIZES) {
    const { p, c, faults } = await visit(browser, url, { viewport: size(s), world: false }), bad = x => problems.push(`${url} ${s}: ${x}`), folds = size(s).width < 900, shown = () => p.locator("#site li:visible").count();
    await p.locator("#menu").click(); if (!(await p.locator("#site").isVisible())) bad("the Menu didn't open");
    const measure = async when => {
      for (let i = 0; i < await p.locator("#site summary").count(); i++) {
        if (folds) await p.locator("#site summary").nth(i).click();
        (await p.evaluate(() => { const out = [], W = innerWidth, box = document.querySelector("#site .list"); if (box.scrollWidth > box.clientWidth) out.push("it scrolls sideways"); for (const a of box.querySelectorAll("a")) { if (!a.checkVisibility()) continue; const r = a.getBoundingClientRect(), t = a.textContent.slice(0, 24); if (r.right > W + 1) out.push(`cut off: ${t}`); if (r.height < 36) out.push(`too small to tap: ${t}`); } const boxes = [...box.querySelectorAll("a,summary")].filter(e => e.checkVisibility()).map(e => [e.getBoundingClientRect(), e.textContent.slice(0, 20)]); for (let i = 0; i < boxes.length; i++) for (let k = i + 1; k < boxes.length; k++) { const [a, n] = boxes[i], [b, m] = boxes[k]; if (a.left < b.right - 13 && b.left < a.right - 13 && a.top < b.bottom - 4 && b.top < a.bottom - 4) out.push(`"${n}" on "${m}"`); } return out; })).forEach(x => bad(`${when}: ${x}`));
      }
    };
    await measure("as it is"); await p.locator("#cmd").fill("wannacry"); if (await shown() !== 1) bad(`searching for wannacry shows ${await shown()} pages`); await p.locator("#cmd").fill("zzz"); if (await shown() !== 0) bad("searching for nonsense shows pages"); await p.locator("#cmd").fill("");
    await p.evaluate(() => { const list = document.querySelectorAll(".there ul")[1], n = list.children.length - 1; for (let i = 0; i < 60; i++) { const li = list.children[i % n].cloneNode(true); li.querySelector("b").textContent += ` ${i + 2}`; list.insertBefore(li, list.lastChild); } });
    await measure("with 60 more projects"); if (folds) await p.evaluate(() => { for (const d of document.querySelectorAll("#site details")) d.open = true; }); const n = await p.evaluate(() => [...document.querySelectorAll(".there ul")[1].children].filter(e => e.checkVisibility()).length); if (n !== 10) bad(`a long group shows ${n} rows, not 10`);
    await p.keyboard.press("Escape"); if (await p.locator("#site").isVisible()) bad("Escape doesn't close it"); if (await p.evaluate(() => document.activeElement.id) !== "menu") bad("focus is lost after closing");
    await p.keyboard.press("/"); await p.keyboard.press("ArrowDown"); if (!(await p.evaluate(() => document.activeElement.matches("#site a, #site summary")) || folds)) bad("the down key doesn't reach the list"); faults.forEach(bad); await c.close();
  }
  return problems;
};
