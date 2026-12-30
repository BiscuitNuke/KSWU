// Nothing flashes while the page moves. The scroll goes on by 2 px, 40 times. A pixel that jumps up and straight back down again is a flash.
// It always reads the same part of the box, so an object that only rides along with the page counts as still.
import { PAGES, name, scenes, show, visit } from "./lib.mjs"; import { grab } from "./pixels.mjs";
const STEPS = 40, BY = 2, LEVELS = 60, LIMIT = 0.0005;
export default async browser => {
  const problems = [];
  for (const url of PAGES) {
    const { p, c } = await visit(browser, url);
    for (const id of await scenes(p)) {
      await show(p, id); await p.evaluate(() => { window.ksw.hold = true; scrollBy({ top: -40, behavior: "instant" }); }); await p.waitForTimeout(300);
      // The part of the box that stays in the window during all steps. A pinned box doesn't move, so that is all of it.
      const { part, pinned } = await p.evaluate(([id, way]) => { const b = document.querySelector(id + " .box") || document.querySelector(id), r = b.getBoundingClientRect(), pinned = getComputedStyle(b).position === "sticky"; return { pinned, part: [Math.ceil(Math.max(0, (pinned ? 0 : way) - r.top)), Math.floor(Math.min(r.height, innerHeight - r.top))] }; }, [id, STEPS * BY]);
      let one, two, worst = 0, when = 0, looked = 0; const bright = (a, k) => a.d[k + 1] * a.d[k + 3] / 255;
      for (let i = 0; i < STEPS; i++) {
        await p.evaluate(by => scrollBy({ top: by, behavior: "instant" }), BY); const now = await grab(p, id, 1, part);
        if (two && [one, two].every(x => x.w === now.w && x.h === now.h)) {
          looked++; let n = 0; for (let k = 0; k < now.d.length; k += 4) { const up = bright(one, k) - bright(two, k), down = bright(one, k) - bright(now, k); if ((up > LEVELS && down > LEVELS) || (up < -LEVELS && down < -LEVELS)) n++; }
          const share = n / (now.d.length / 4); if (share > worst) { worst = share; when = i; }
        }
        two = one; one = now;
      }
      await p.evaluate(() => { window.ksw.hold = false; }); console.log(`     /${name(url)} ${id}: ${(worst * 100).toFixed(3)}% at most${pinned ? ", pinned" : ""}`);
      if (looked < STEPS / 2) problems.push(`/${name(url)} ${id}: the box changes its size while the page moves, so only ${looked} of ${STEPS} steps could be compared`);
      if (worst > LIMIT) problems.push(`/${name(url)} ${id}: ${(worst * 100).toFixed(3)}% of the box flashes, at step ${when}. The limit is ${LIMIT * 100}%`);
    }
    await c.close();
  }
  return problems;
};
