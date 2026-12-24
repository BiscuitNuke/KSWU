// Is any 3D pixel, floating label or other text on top of a word? Is any word off the side of the window?
import { PAGES, size, visit } from "./lib.mjs";
const SIZES = ["320x568", "844x390", "360x640", "390x844", "700x900", "768x1024", "820x700", "905x600", "1012x742", "1185x652", "1440x900", "1920x1080", "2560x1440"];
export default async (browser, { motion, sizes = motion ? ["390x844", "905x600", "1185x652"] : SIZES }) => {
  const problems = [];
  for (const url of PAGES) for (const s of sizes) {
    const viewport = size(s), { p, c, faults } = await visit(browser, url, { viewport, motion }), tall = await p.evaluate(() => document.body.scrollHeight), seen = new Set(faults);
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) seen.add("the page scrolls sideways");
    for (let y = 0; y < tall - viewport.height; y += Math.round(viewport.height * (motion ? 0.17 : 0.42))) {
      await p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(motion ? 330 : 240); (await p.evaluate(look)).forEach(x => seen.add(x));
    }
    seen.forEach(x => problems.push(`${url} ${s}: ${x}`)); await c.close();
  }
  return problems;
};
const look = () => new Promise(done => { dispatchEvent(new Event("scroll")); requestAnimationFrame(() => {
  const W = document.documentElement.clientWidth, H = innerHeight, bar = 58, copy = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = copy.getContext("2d", { willReadFrequently: true }), world = document.getElementById("world"); if (world) g.drawImage(world, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data, found = [], words = [], pinned = document.querySelector(".walk .box")?.getBoundingClientRect(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const t = walk.currentNode, e = t.parentElement; if (!t.data.trim() || !e.checkVisibility() || e.closest("script,style,[data-tag],#scan,#cli,#cliout,.skip,.vh,.bits,[hidden],[aria-hidden=true]")) continue; const css = getComputedStyle(e); if (css.visibility === "hidden" || css.opacity === "0") continue;
    const r = document.createRange(); r.selectNodeContents(t);
    for (const q of r.getClientRects()) { if (pinned && pinned.width > innerWidth * 0.9 && e.closest(".walk .steps,#n1 .intro") && q.top < pinned.bottom - 2) { const step = e.closest(".stack"); if (q.bottom - q.height * 0.24 > pinned.bottom && !step.classList.contains("long") && +getComputedStyle(step).opacity * getComputedStyle(e.closest(".stack > *")).opacity > 0.75 && q.top + q.height * 0.24 < pinned.bottom - 4) found.push(`the picture cuts "${t.data.trim().slice(0, 34)}" in half`); continue; } if (q.bottom > 2 && q.top < H - bar && q.width > 2) words.push([q, t.data.trim().slice(0, 34), !!e.closest("code,.dial"), e.closest(".btn,button") || e]); }
  }
  for (const [q, t, skip] of words) { if (skip) continue; if (q.right > W + 1 || q.left < -1) found.push(`off the side: "${t}"`); let hit = 0, all = 0; for (let y = Math.max(0, q.top + q.height * 0.18); y < Math.min(H - bar, q.bottom - q.height * 0.18); y += 3) for (let x = Math.max(0, q.left); x < Math.min(W, q.right); x += 3) { all++; if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 90) hit++; } if (all && hit / all > 0.012) found.push(`3D over "${t}"`); }
  for (const tag of document.querySelectorAll("[data-tag]")) { if (tag.style.opacity !== "1") continue; const a = tag.getBoundingClientRect(); for (const [q, t] of words) if (a.left < q.right - 1 && a.right > q.left + 1 && a.top + 3 < q.bottom && a.bottom - 3 > q.top) found.push(`label "${tag.textContent}" over "${t}"`); }
  // Light words may stand on the black. Dark ones would be gone there, but not on a button, which brings its own color.
  for (const [q, t, , e] of words) if (!e.closest(".btn:not(.two)") && getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).reduce((a, b) => a + +b, 0) < 480 && [[q.right - 2, q.bottom - 3], [q.right - 2, q.top + 3], [q.left + 2, q.bottom - 3]].some(([x, y]) => y > 0 && y < H - bar && document.elementsFromPoint(x, y).some(e => e.classList.contains("slab")))) found.push(`the black slant over "${t}"`);
  const core = words.filter(w => !w[3].closest("code")).map(([q, t, , e]) => { const s = e.matches(".btn,button") ? e.getBoundingClientRect() : q, cut = e.matches(".btn,button") ? 0 : q.height * 0.24; return [s.left, s.right, s.top + cut, s.bottom - cut, t, e]; });
  for (let i = 0; i < core.length; i++) for (let k = i + 1; k < core.length; k++) { const a = core[i], b = core[k]; if (a[5] !== b[5] && !a[5].contains(b[5]) && !b[5].contains(a[5]) && a[0] < b[1] - 2 && b[0] < a[1] - 2 && a[2] < b[3] - 2 && b[2] < a[3] - 2) found.push(`"${a[4]}" on "${b[4]}"`); }
  done(found);
}); });
