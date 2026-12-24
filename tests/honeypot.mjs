// The honeypot page: six fake machines come out of the pot and go back in, one attack goes from stop to stop, and what attackers write is never more than text.
import { BASE, PAGES, size, visit } from "./lib.mjs";
const URL = "projects/honeypot/", STOPS = ["trap", "wazuh", "attackfeed", "hambot", "map"];
const told = p => p.evaluate(() => [...document.querySelectorAll(".told>div")].filter(d => d.checkVisibility({ visibilityProperty: true })).map(d => d.dataset.step).join()), field = (p, f) => p.locator(`[data-field=${f}]`).innerText();
export default async (browser, { app }) => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x);

  // One attack, by the button, by the stops and by the arrow keys.
  { app.feed = "loud"; const { p, c, faults } = await visit(browser, URL, { world: false }); await p.waitForTimeout(500); if (await told(p) !== "trap") bad(`at first it shows ${await told(p)}`);
    const one = await field(p, "country"), tall = () => p.evaluate(() => document.querySelector("#one").offsetHeight), high = await tall(); if (!/^[A-Z][a-z]/.test(one)) bad(`the country is "${one}"`);
    for (const s of STOPS.slice(1)) { await p.click("#next"); if (await told(p) !== s) bad(`Next shows ${await told(p)}, not ${s}`); if (Math.abs(await tall() - high) > 1) bad(`${s} moves the page by ${await tall() - high} px`); }
    if (await field(p, "address") !== "stays here" || await field(p, "command") !== "stays here") bad("at the map, the address or the commands go out"); if (await field(p, "country") !== one) bad("the country changes on the way");
    if (await p.locator("#next").innerText() !== "Let another one in") bad("the button at the end is wrong"); await p.click("#next"); if (await told(p) !== "trap") bad("another one doesn't start at the trap");
    await p.focus("#stops-pick [data-step=trap]"); await p.keyboard.press("ArrowLeft"); if (await told(p) !== "map") bad("the arrow keys don't go round");
    // The bars: point at an hour, or go there with the keys.
    await p.locator("#chart").scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector("#chart").scrollIntoView({ block: "center", behavior: "instant" })); const r = await p.locator("#chart").boundingBox(); await p.mouse.move(r.x + r.width * 2.5 / 24, r.y + 20); if (await p.locator("#hour").inputValue() !== "2") bad("pointing at a bar doesn't pick its hour"); await p.focus("#hour"); await p.keyboard.press("ArrowRight"); if (await p.locator(".bars .on").evaluate(e => [...e.parentNode.children].indexOf(e)) !== 3) bad("the arrow keys don't pick an hour");
    if (await p.locator("#potbar").isVisible()) bad("the button for the 3D shows without the 3D"); problems.push(...faults); await c.close(); }

  // Without scripts all of it is there.
  { const { p, c } = await visit(browser, URL, { world: false, javaScriptEnabled: false }); if ((await told(p)).split(",").length !== 5) bad("without scripts not all of the stops are there"); if (await p.locator("#next").isVisible()) bad("without scripts the button shows"); await c.close(); }

  // A feed that somebody tampered with: no markup, no strange country, no made-up kind on the page.
  { const c = await browser.newContext(), p = await c.newPage(), doc = await (await fetch(BASE + "attacks.json")).json(), evil = "<img src=x onerror=alert(1)>"; let asked = false; p.on("dialog", d => { asked = true; d.dismiss(); });
    doc.events = [{ t: doc.generated, cc: evil, kind: "ssh" }, { t: doc.generated, cc: "US", kind: evil }, { t: evil, cc: "US", kind: "ssh" }, null, { t: doc.generated - 60, cc: "ZZ", kind: "constructor" }]; doc.honeypots.push([evil, 5], ["conpot", evil], null); doc.countries = [[evil, evil, 1]]; doc.sample_family = evil; doc.attribution = evil;
    await p.route("**/attacks.json", r => r.fulfill({ json: doc })); await p.goto(BASE + URL); await p.waitForTimeout(600); if (asked || /onerror|constructor/.test(await p.evaluate(() => document.querySelector("main").innerText + document.querySelector("main").innerHTML.replace(/<script[\s\S]*?<\/script>/g, "")))) bad("something from a bad feed is on the page"); if (await p.locator("#slip-h").innerText() !== "What the logs keep") bad("a bad event counts as a real one"); await c.close(); }

  // The pot, with the button, the keys and the mouse.
  { app.feed = "loud"; const { p, c, faults } = await visit(browser, URL, { viewport: size("1280x800") }); await p.waitForTimeout(900); const pot = () => p.evaluate(() => window.ksw.pot()), says = () => p.locator("#which").innerText(); if ((await pot()).open) bad("3D: the pot is open at first");
    await p.click("#lift"); await p.waitForTimeout(400); let q = await pot(); if (!q.open || q.p !== 1) bad("3D: the button doesn't open the pot"); if (await says() !== "Six of about 20.") bad(`3D: open, it says "${await says()}"`);
    await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); if (!/^Fake shell, SSH and Telnet\. 3,450 attacks in the last 24 hours\.$/.test(await says())) bad(`3D: the second machine says "${await says()}"`);
    await p.mouse.move(...(q.at[5])); await p.waitForTimeout(300); if (await says() !== "Fake printer.") bad(`3D: pointing at the printer says "${await says()}"`); await p.keyboard.press("Escape"); await p.waitForTimeout(300); if ((await pot()).open) bad("3D: Escape doesn't close the pot");
    await p.mouse.move(100, 300); await p.waitForTimeout(500); q = await pot(); await p.mouse.move(...q.pot); await p.waitForTimeout(400); if (!(await pot()).open) bad("3D: pointing at the pot doesn't open it"); await p.mouse.move(100, 300); await p.waitForTimeout(900); if ((await pot()).open) bad("3D: it doesn't close when the mouse goes away"); problems.push(...faults); await c.close(); }
  { const { p, c } = await visit(browser, URL, { viewport: size("390x844"), hasTouch: true, isMobile: true }); await p.waitForTimeout(900); const pot = () => p.evaluate(() => window.ksw.pot()); await p.touchscreen.tap(...(await pot()).pot); await p.waitForTimeout(500); if (!(await pot()).open) bad("phone: a tap doesn't open the pot"); await p.touchscreen.tap(...(await pot()).at[0]); await p.waitForTimeout(300); if (!/^Fake industrial controller/.test(await p.locator("#which").innerText())) bad("phone: a tap on a machine doesn't name it"); await p.touchscreen.tap(...(await pot()).pot); await p.waitForTimeout(500); if ((await pot()).open) bad("phone: a second tap doesn't close it");
    const tall = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight); if (tall > 9.05) bad(`it is ${tall.toFixed(2)} phone screens. The limit is 9`); await c.close(); }
  return problems;
};
