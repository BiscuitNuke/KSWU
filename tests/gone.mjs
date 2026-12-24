// The page for an address that doesn't exist: what it says, where it leads, and what it does with an odd address.
import { BASE, PAGES, size, visit } from "./lib.mjs";
export default async browser => {
  if (!PAGES.includes("404.html")) return null; const problems = [], bad = x => problems.push(x);
  { const { p, c } = await visit(browser, "projects/nothing/", { world: false }), r = await c.request.get(BASE + "projects/nothing/"); if (r.status() !== 404) bad(`it answers ${r.status()}`);
    if (await p.locator("h1").textContent() !== "Nothing here.") bad("it has another headline"); const t = await p.locator(".trace").textContent(); if (!t.startsWith("$ traceroute ksw.dev/projects/nothing/\n")) bad(`the trace starts with "${t.slice(0, 50)}"`); if (!t.endsWith("ROUTE NOT FOUND")) bad("the trace doesn't end");
    await p.getByRole("button", { name: "Open the menu" }).click(); if (!await p.locator("#site").isVisible()) bad("the button doesn't open the Menu"); await p.keyboard.press("Escape"); await p.waitForTimeout(400); await p.getByRole("link", { name: "Back home" }).click(); await p.waitForLoadState(); if (new URL(p.url()).pathname !== "/") bad(`the way home leads to ${p.url()}`); await c.close(); }
  // A new line or a turned text would let a stranger's link write on the page. A long address is cut between two letters.
  for (const [path, want] of [["no%0A8%20root/", "/no%0A8%20root/"], ["a%E2%80%AEb/", "/a%E2%80%AEb/"], ["%E0%A4%A", "/%E0%A4%A"], ["x".repeat(57) + "%F0%9F%90%88%F0%9F%90%88%F0%9F%90%88", "/" + "x".repeat(57) + "\u{1f408}…"]]) { const { p, c } = await visit(browser, path, { world: false }), t = await p.locator("#typed").textContent({ timeout: 2000 }).catch(() => "no page"); if (t !== want) bad(`/${path} is said back as "${t}"`); await c.close(); }
  // The way back is in the first view.
  for (const s of ["320x568", "390x844", "844x390", "1280x720", "1440x900", "2560x1440"]) { const { p, c } = await visit(browser, "x".repeat(200), { viewport: size(s), world: false }); const [btn, bar, wide] = await p.evaluate(() => [document.querySelector("main .btn").getBoundingClientRect().bottom, document.getElementById("cli").getBoundingClientRect().top, document.documentElement.scrollWidth > innerWidth]); if (wide) bad(`${s}: a long address makes the page scroll sideways`); if (btn > bar && !/^(320|844)/.test(s)) bad(`${s}: the way home is ${Math.round(btn - bar)} px below the first view`); await c.close(); }
  return problems;
};
