// A page that reads the live feed says the right thing on a loud day, on a quiet day, when the feed is old, when it's empty and when it's gone.
// A page tells this test what to look at: data-feed on an element, with the words for each case in tests/feeds/words.json.
import { readFileSync } from "node:fs"; import { PAGES, name, size, visit } from "./lib.mjs";
export default async (browser, { app }) => {
  const problems = [], want = JSON.parse(readFileSync("tests/feeds/words.json", "utf8")); let looked = 0;
  for (const url of PAGES) if (!want["/" + url]) { const { p, c } = await visit(browser, url, { world: false }); if (await p.locator("[data-feed]").count()) problems.push(`/${name(url)} reads the feed, and tests/feeds/words.json doesn't say what it has to say`); await c.close(); }
  for (const url of PAGES) for (const [feed, rules] of Object.entries(want["/" + url] || {})) {
    app.feed = feed === "gone" ? "" : feed; const { p, c, faults } = await visit(browser, url, { world: false, viewport: size("390x844") }); await p.waitForTimeout(700); looked++;
    // A wrong value can send a script around in circles. Then the page answers nothing at all.
    if (await Promise.race([p.evaluate(() => 1), new Promise(ok => setTimeout(ok, 8000, 0))]) !== 1) { problems.push(`/${name(url)}, ${feed} feed: the page hangs`); await Promise.race([c.close(), new Promise(ok => setTimeout(ok, 2000))]); continue; }
    for (const [where, yes, no] of rules) { const e = p.locator(where).first(), t = await e.count() ? (await e.innerText()).replace(/\s+/g, " ") : null; if (t === null) problems.push(`/${name(url)}, ${feed} feed: no ${where}`); else { if (yes && !new RegExp(yes, "i").test(t)) problems.push(`/${name(url)}, ${feed} feed: ${where} says "${t.slice(0, 90)}", not "${yes}"`); if (no && new RegExp(no, "i").test(t)) problems.push(`/${name(url)}, ${feed} feed: ${where} says "${t.slice(0, 90)}"`); } }
    faults.forEach(x => problems.push(`/${name(url)}, ${feed} feed: ${x}`)); if (await p.evaluate(() => /\b(NaN|undefined|null|Infinity)\b/.test(document.body.innerText))) problems.push(`/${name(url)}, ${feed} feed: a value is missing on the page`); await c.close();
  }
  return looked || problems.length ? problems : null;
};
