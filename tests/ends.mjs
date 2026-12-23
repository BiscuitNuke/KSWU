// Where one part of a page stops and the next one starts: you can see an edge, and the words stay away from it.
import { HOME, size, visit } from "./lib.mjs"; import { pixels } from "./pixels.mjs";
const ORANGE = (d, k) => d[k] > 200 && d[k + 1] > 90 && d[k + 1] < 170 && d[k + 2] < 70;
export default async (browser, { app, sizes = ["320x568", "390x844", "768x1024", "1280x800", "1440x900", "1920x1080", "2560x1440"] }) => {
  const problems = [];
  if (HOME) for (const s of sizes) {
    const { p, c } = await visit(browser, "", { viewport: size(s), world: false }), bad = x => problems.push(`home ${s}: ${x}`), { width: W } = size(s);
    const parts = await p.evaluate(() => [...document.querySelectorAll("#n1,main>section,#contact")].map(e => ({ id: e.id, dark: e.classList.contains("k"), ends: e.classList.contains("k") || !!e.querySelector(".dial") })));   // the slider ends its orange section in black
    for (let i = 1; i < parts.length; i++) {
      const [a, b] = [parts[i - 1], parts[i]]; if (a.ends !== b.dark) continue;   // orange on black is an edge
      // The last words above, the first words below, and what is drawn between the two.
      const [top, end] = await p.evaluate(([a, b]) => { const lines = id => { const w = document.createTreeWalker(document.getElementById(id), 4), out = []; while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.data.trim() || !e.checkVisibility() || e.closest("[data-tag],[aria-hidden=true]")) continue; const r = document.createRange(); r.selectNodeContents(w.currentNode); out.push(...r.getClientRects()); } return out; }, y0 = Math.max(...lines(a).map(r => r.bottom)) + scrollY, y1 = Math.min(document.querySelector(`#${b} .box`).getBoundingClientRect().top, ...lines(b).map(r => r.top)) + scrollY; scrollTo({ top: y0 - 40, behavior: "instant" }); return [y0 - scrollY, y1 - scrollY]; }, [a.id, b.id]);
      const h = Math.ceil(end - top), { w, d } = await pixels(p, { x: 0, y: Math.round(top), width: W, height: h });
      for (const x of [0.02, 0.25, 0.5, 0.75, 0.97].map(k => Math.round(w * k))) { let first = -1, last = -1; for (let y = 0; y < h; y++) if (ORANGE(d, (y * w + x) * 4)) { if (first < 0) first = y; last = y; } if (first < 0) { bad(`no edge between #${a.id} and #${b.id}`); break; } if (first < 14 || h - last < 24) { bad(`the edge between #${a.id} and #${b.id} is ${first} px under the words and ${h - last} px above the next ones`); break; } if (last - first < 9) { bad(`the edge between #${a.id} and #${b.id} is only ${last - first} px thick`); break; } }
    }
    await c.close();
  }
  // The slider and the line about its hour are in the first view of the chart, also in a laptop window that isn't tall.
  if (HOME) for (const feed of ["loud", "early", "quiet", "ends", ""]) { app.feed = feed; for (const s of ["1200x640", "1200x696", "1366x657", "1440x680", "1280x800"]) { const { p, c } = await visit(browser, "", { viewport: size(s), world: false }); await p.waitForTimeout(400); const under = await p.evaluate(() => { document.getElementById("attack").scrollIntoView({ behavior: "instant" }); const r = document.createRange(); r.selectNodeContents(document.getElementById("hourout")); return Math.round(Math.max(r.getBoundingClientRect().bottom, document.getElementById("hour").getBoundingClientRect().bottom) - document.getElementById("cli").getBoundingClientRect().top); }); if (under > -4) problems.push(`home ${s}, ${feed || "gone"} feed: the slider and its line end ${under} px below the edge of the command bar`); await c.close(); } }
  app.feed = "loud"; return problems;
};
