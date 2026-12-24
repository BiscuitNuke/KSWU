// The Menu, by finger, mouse and key, from a small phone to a wide screen. Then again with 60 more projects than the site has.
import { createRequire } from "node:module"; import { PAGES, size, visit } from "./lib.mjs";
const SIZES = ["320x568", "390x844", "844x390", "905x600", "1440x900", "2560x1440"], FIT = ["1200x640", "1280x720", "1280x800", "1440x900", "1920x1080", "2560x1440", "390x844", "360x640", "320x568"];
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
  // With no search, the open Menu shows all of it at once: no scroll, and nothing behind the command bar. On a phone that is with each group closed.
  // In Firefox too, as it breaks columns in its own places.
  const { firefox } = createRequire(import.meta.url)("playwright"), fox = await firefox.launch().catch(() => null); if (!fox) console.log("  Firefox isn't installed here, so the fit wasn't measured in it");
  for (const [b, who] of [[browser, ""], [fox, "Firefox "]]) if (b) for (const url of PAGES) for (const s of FIT) {
    const { p, c } = await visit(b, url, { viewport: size(s), world: false }); await p.locator("#menu").click();
    (await p.evaluate(() => { const out = [], list = document.querySelector("#site .list"), end = document.getElementById("cli").getBoundingClientRect().top, seen = [...list.querySelectorAll("a,summary")].filter(e => e.checkVisibility());
      for (const box of [list, list.querySelector(".here")]) { if (box.scrollHeight > box.clientHeight + 1 && getComputedStyle(box).overflowY !== "visible") out.push(`${box.className} needs a scroll: ${box.scrollHeight} px in ${box.clientHeight}`); if (box.scrollWidth > box.clientWidth + 1) out.push(`${box.className} scrolls sideways`); }
      for (const e of seen) { const r = e.getBoundingClientRect(); if (r.bottom > end + .5 || r.top < -.5) out.push(`out of view: ${e.textContent.slice(0, 24)}`); if (r.right > innerWidth + 1 || r.left < -1) out.push(`cut off at the side: ${e.textContent.slice(0, 24)}`); }
      for (const b of list.querySelectorAll("summary b")) if (b.scrollWidth > b.clientWidth + 1) out.push(`the name runs into its number: ${b.textContent}`);
      for (const n of list.querySelectorAll("a span")) if (n.checkVisibility()) { const by = n.getBoundingClientRect().top - n.previousElementSibling.getBoundingClientRect().bottom; if (Math.abs(by) > 3) out.push(`a note is ${Math.round(by)} px from its name: ${n.textContent}`); }
      if (seen.length < 5) out.push("it shows nearly nothing"); return out; })).forEach(x => problems.push(`${who}${url} ${s}: ${x}`));
    await c.close();
  }
  await fox?.close();
  return problems;
};
