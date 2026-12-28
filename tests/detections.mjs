// The detection rules. The saved copy works alone, the live one takes its place, no rule claims more than its tests, and nothing in the feed is more than text.
import { readFileSync } from "node:fs"; import { BASE, PAGES, size, visit } from "./lib.mjs"; import { clean, stale, tested } from "../src/k/detect.js";
const URL = "detections/", saved = JSON.parse(readFileSync("lib/detections.json", "utf8")), ID = n => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export default async (browser, { app }) => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x), loud = JSON.parse(readFileSync("tests/feeds/loud/detections.json", "utf8"));
  // The words, without a page.
  { const all = clean(loud), of = s => all.rules.find(r => r.state === s); if (/pass/i.test(tested(of("offline"), all.run)) || !/isn't on the live server yet/.test(tested(of("offline"), all.run))) bad("a rule that isn't live sounds like it is"); if (/^Passed/.test(tested(of("failing"), all.run))) bad("a rule that fails sounds fine");
    if (all.rules.some(r => r.source !== "honeypot" && (r.day ?? r.month ?? r.last) !== null) || clean({ ...loud, rules: loud.rules.map(r => ({ ...r, source: "servers" })) }).rules.some(r => (r.day ?? r.month ?? r.last) !== null)) bad("a rule for my servers has hits");
    if (stale({ run: { t: 1e6 } }, 1e6 + 47 * 3600) || !stale({ run: { t: 1e6 } }, 1e6 + 49 * 3600) || stale({ run: null }, 1)) bad("stale doesn't start at 48 hours");
    for (const d of [null, 5, "x", [], {}, { schema: 1 }, { ...loud, rules: {} }, { ...loud, rules: [null, 1, {}] }, { ...loud, generated: "now" }]) if (clean(d) !== null) bad(`clean() takes ${JSON.stringify(d)?.slice(0, 40)}`); }

  // Without a feed: the saved copy, all of it, with and without scripts.
  app.feed = ""; for (const js of [true, false]) { const { p, c, faults } = await visit(browser, URL, { world: false, javaScriptEnabled: js }), say = x => bad(`no feed, ${js ? "with" : "without"} scripts: ${x}`); if (js) await p.waitForTimeout(500);
    if (await p.locator("#list>li").count() !== saved.rules.length) say(`${await p.locator("#list>li").count()} rules, not ${saved.rules.length}`); const top = p.locator("#list summary").first(); await top.click(); if (!await p.locator("#list pre").first().isVisible()) say("a tap doesn't open a rule"); if (await p.locator("#sift").isVisible() !== js) say("the filter is wrong");
    if (!js) { await p.goto(BASE + URL + "#" + saved.rules[1].id); if (!await p.locator(`[id='${saved.rules[1].id}'] + .pn dd`).first().isVisible()) say("a link to a rule doesn't show it"); } faults.forEach(say); await c.close(); }

  app.feed = "loud"; for (const s of ["1440x900", "768x1024", "390x844", "320x640"]) {
    const { p, c, faults } = await visit(browser, URL, { viewport: size(s), world: false }), need = (ok, x) => { if (!ok) bad(`${s}: ${x}`); }, many = () => p.locator("#list>li:visible").count(), wide = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth); await p.waitForTimeout(500);
    need(await many() === 6 && !await wide(), `${await many()} of the 6 live rules show, or the page scrolls sideways`);
    for (const [id, k] of [["honeypot", 4], ["servers", 1], ["gateway", 1]]) { await p.locator("#" + id).click(); need(await many() === k && new global.URL(p.url()).hash === "#" + id, `${id} shows ${await many()}, not ${k}`); }
    await p.locator("#level").selectOption("high"); need(await many() === 0 && /fits both/.test(await p.locator("#shown").textContent()), "nothing fits, and it doesn't say so"); await p.locator("#honeypot").click(); need(await many() === 2, "source and level don't work together"); await p.locator("#level").selectOption(""); await p.locator("#all").click(); need(await many() === 6, "All doesn't show all");
    // One is open at a time, the tapped one stays, and long lines break.
    const a = p.locator(`[id='${ID(1)}']`), b = p.locator(`[id='${ID(3)}']`); await a.click(); await b.scrollIntoViewIfNeeded(); const was = (await b.boundingBox()).y; await b.click(); await p.waitForTimeout(60); need(Math.abs((await b.boundingBox()).y - was) < 3 && await p.locator("#list [open]").count() === 1, "a tapped rule jumps, or two are open");
    await p.evaluate(() => document.querySelectorAll("#list details").forEach(d => { d.open = true; })); need(!await wide(), "an open rule makes the page scroll sideways"); await p.evaluate(() => document.querySelectorAll("#list details").forEach(d => { d.open = false; }));
    await a.click(); await p.keyboard.press("Escape"); need(await p.locator("#list [open]").count() === 0 && await p.evaluate(() => document.activeElement.id) === ID(1), "Escape doesn't close it and go back");
    // The links: to my matrix if it has the technique, and to MITRE if not. Hits for the honeypot only.
    const links = n => p.locator(`[id='${ID(n)}'] + .pn [data-f=links] a`).evaluateAll(l => l.map(x => x.getAttribute("href")).join()), hits = n => p.locator(`[id='${ID(n)}'] + .pn [data-f=hits]`).evaluate(e => e.parentElement.hidden ? "" : e.textContent);
    need(await links(1) === "/matrix/#T1105" && await links(4) === "https://attack.mitre.org/techniques/T1595/003/,/matrix/#T1552.001", `the links are ${await links(1)} and ${await links(4)}`); need(/^41 in 24 hours and 1,204 in 30 days/.test(await hits(1)) && await hits(3) === "" && await hits(4) === "" && await hits(5) === "No count yet.", "the hits are wrong");
    faults.forEach(bad); await c.close();
  }
  // A link to a rule that only the live copy has.
  { const { p, c } = await visit(browser, URL + "#" + ID(3), { world: false, viewport: size("390x844") }); await p.waitForTimeout(700); if (!await p.locator(`[id='${ID(3)}'] + .pn`).isVisible() || !await p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight - 56; }, ID(3))) bad("a link to a new rule doesn't open it where you can see it"); await c.close(); }
  // Hostile text stays text.
  { app.feed = "nasty-rules"; for (const at of [URL, "matrix/"]) { const { p, c, faults } = await visit(browser, at, { world: false }); await p.waitForTimeout(500); if (await p.locator("main img, main script:not([type]), main pre b").count()) bad(`/${at}: a bad feed makes HTML`); faults.forEach(bad); await c.close(); } }
  // The matrix: the mark is there for a passing rule only, and each link lands on its card.
  { app.feed = "loud"; const { p, c } = await visit(browser, "matrix/", { world: false }); await p.waitForTimeout(500); const marks = await p.locator("#matrix summary:has(em:not([hidden]))").evaluateAll(l => l.map(e => e.id).sort().join()); if (marks !== "T1098.004,T1105,T1136.001") bad(`the matrix marks ${marks}`); const line = await p.locator("[id='T1686'] + .pn .mine").textContent(); if (line !== "My rules for it: Firewall flushed in the fake shell (not live yet).") bad(`the matrix says "${line}"`);
    await p.locator("[id='T1105']").click(); await p.locator("[id='T1105'] + .pn .mine a").click(); await p.waitForURL("**/detections/#*"); await p.waitForTimeout(500); if (!await p.locator(`[id='${ID(1)}'] + .pn`).isVisible()) bad("the link in the matrix doesn't open the rule"); await c.close(); }
  { app.feed = "quiet"; const { p, c } = await visit(browser, "matrix/", { world: false }); await p.waitForTimeout(500); if (await p.locator("#matrix em:visible").count()) bad("the matrix says tested for a rule that isn't live"); await c.close(); }
  return problems;
};
