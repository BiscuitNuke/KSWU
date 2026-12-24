// Every link and every button on every page can be pressed: nothing lies on top of it. In WebKit, which every browser on an iPhone uses, and in Firefox.
// Chrome is not enough. An invisible layer once covered the two large buttons of all nine projects in WebKit only.
import { firefox, webkit } from "playwright"; import { existsSync } from "node:fs"; import { BASE, PAGES } from "./lib.mjs";
export default async () => {
  const problems = []; let ran = 0;
  for (const kind of [webkit, firefox]) {
    if (!existsSync(kind.executablePath())) { console.log(`  ${kind.name()} isn't installed here, so it wasn't checked`); if (process.env.CI) problems.push(`${kind.name()} isn't installed`); continue; }
    const browser = await kind.launch(); ran++;
    for (const [width, height] of [[402, 682], [1440, 900]]) for (const url of PAGES) {
      const c = await browser.newContext({ viewport: { width, height } }), p = await c.newPage(), bad = x => problems.push(`${kind.name()}, /${url}, ${width} px wide: ${x}`); p.on("pageerror", e => bad("script error: " + e.message.slice(0, 160)));
      // Without the 3D, as it is slow here and changes nothing about what lies on what.
      await p.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : get.call(this, k, ...a); }; });
      await p.goto(BASE + url); await p.waitForTimeout(600);
      const under = await p.evaluate(async () => {
        const out = new Set(), all = [...document.querySelectorAll("main :is(a,button,summary,input,select),footer :is(a,button),#cli :is(button,input)")].filter(e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest("[aria-hidden=true]") && getComputedStyle(e).pointerEvents !== "none");
        const top = e => { const q = [...e.getClientRects()].sort((a, b) => b.width * b.height - a.width * a.height)[0]; if (!q || q.width < 2 || q.height < 2) return; const t = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return t && (e.contains(t) || t.contains(e) && t.closest("a,button,label")) ? undefined : t || document.body; };
        for (const e of all) { let t; for (const down of e.closest("#cli") ? [0] : [0.5, 0.75, 0.25]) { if (!e.closest("#cli")) { scrollBy({ top: e.getBoundingClientRect().top - innerHeight * down, behavior: "instant" }); await new Promise(requestAnimationFrame); } t = top(e); if (!t) break; }   // a picture that stays in the window may cover it for a while
          if (t) out.add(`"${(e.textContent || e.id).trim().slice(0, 24)}" lies under ${t.tagName.toLowerCase()}${t.id && "#" + t.id}`); }
        return [...out];
      });
      under.slice(0, 4).forEach(bad); await c.close();
    }
    await browser.close();
  }
  return ran || problems.length ? problems : null;
};
