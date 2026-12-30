// The boot screen fits on the smallest phone, and it goes away by itself.
import { PAGES, size, visit } from "./lib.mjs";
export default async browser => { const problems = []; for (const s of ["320x568", "390x844", "1280x800"]) { const { p, c, faults } = await visit(browser, PAGES[0], { viewport: size(s), motion: true, world: false }), bad = x => problems.push(`${s}: ${x}`);
  await p.locator("#cmd").fill("boot"); await p.keyboard.press("Enter"); await p.waitForFunction(() => /granted/.test(document.querySelector(".boot pre")?.textContent || ""));
  const over = await p.evaluate(() => { const t = document.querySelector(".boot pre"), r = document.createRange(); r.selectNodeContents(t); return Math.max(...[...r.getClientRects()].map(q => q.right)) - innerWidth; }); if (over > 0) bad(`a line of the boot screen is cut off by ${Math.round(over)} px`);
  await p.waitForTimeout(2500); if (await p.locator(".boot").count()) bad("the boot screen stays"); faults.forEach(bad); await c.close(); } return problems; };
