// WannaCry: each tool shows its own words and dials one wheel, nothing moves on by itself, the lock can be opened by hand, and the page has nothing that leads to the malware.
import { readFileSync } from "node:fs"; import { PAGES, show, size, visit } from "./lib.mjs"; import { getProject } from "../lib/profile.ts";
const URL = "projects/wannacry/", TOOLS = ["strings", "imports", "ida", "x32dbg"], CODE = "0x86";
const words = p => p.evaluate(() => [...document.querySelectorAll("#said>div")].filter(d => d.checkVisibility({ visibilityProperty: true })).map(d => d.dataset.tool).join());
export default async browser => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x);

  // The buttons, the arrow keys and the two commands, without the 3D.
  { const { p, c, faults } = await visit(browser, URL, { world: false, motion: true });
    if (await words(p) !== "strings") bad(`at first it shows ${await words(p)}`); await p.evaluate(() => document.querySelector("#switch").scrollIntoView()); await p.waitForTimeout(5000); if (await words(p) !== "strings") bad("it moves on by itself");
    const tall = () => p.evaluate(() => document.querySelector("#said").offsetHeight), high = await tall();
    for (const t of TOOLS) { await p.click(`#pick [data-tool=${t}]`); const [src, on] = await p.evaluate(() => [document.querySelector("#switch .box img").src, document.querySelector("#pick [aria-pressed=true]").dataset.tool]); if (await words(p) !== t || on !== t || !src.endsWith(`still-wannacry-${t}.webp`)) bad(`${t}: the words are ${await words(p)}, the button is ${on}, the picture is ${src.split("/").at(-1)}`); if ((await c.request.get(src)).status() !== 200) bad(`${t} has no picture`); if (await tall() !== high) bad(`${t}: the words move the page`); }
    await p.focus("#pick [data-tool=x32dbg]"); await p.keyboard.press("ArrowRight"); if (await words(p) !== "strings") bad("the arrow keys don't go round");
    await p.fill("#cmd", "tool ida"); await p.keyboard.press("Enter"); if (await words(p) !== "ida") bad("the command tool does nothing"); await p.fill("#cmd", "unlock"); await p.keyboard.press("Enter"); if (await words(p) !== "x32dbg") bad("the command unlock does nothing");
    if (await p.locator(".tip:visible").count()) bad("a hint for the 3D shows without the 3D"); problems.push(...faults); await c.close(); }
  { const { p, c } = await visit(browser, URL, { world: false, javaScriptEnabled: false }); if (await words(p) !== TOOLS.join()) bad("without scripts not all four tools are there"); if (await p.locator("#pick").isVisible()) bad("without scripts the buttons show");
    // It explains the analysis and nothing else: the domain is text, nothing leads to a sample, and there is no hash and no address of a machine.
    const said = await p.evaluate(() => document.querySelector("main").innerText), html = await p.content(), out = await p.evaluate(() => [...document.querySelectorAll("a[href]")].map(a => a.href).filter(h => /iuqer|virustotal|malware|bazaar|sample|\.(exe|zip|7z|bin|dll)\b/i.test(h)));
    for (const l of getProject("wannacry").tools.flatMap(t => [t.note, ...(t.name === "Strings" ? t.lines : [])]).filter(Boolean)) if (!said.includes(l)) bad(`the page doesn't say "${l}"`);
    if (out.length) bad(`it links to ${out}`); if (/\b([0-9a-f]{32}|[0-9a-f]{40}|[0-9a-f]{64})\b/i.test(said)) bad("there is a hash in the words"); if (/\b\d{1,3}(\.\d{1,3}){3}\b/.test(said)) bad("there is an address in the words"); const x86 = html.replace(/<script[\s\S]*?<\/script>/g, "").match(/<main[\s\S]*<\/main>/)[0].match(/\b(call|push|mov|jnz|jz|lea|xor|test)\s+(?:\w+:\w+|e\w\w,|short\b)/gi) ?? []; if (x86.length !== 4) bad(`there are ${x86.length} lines of its code on the page, not the four of the check`); if (/→/.test(said)) bad("there is an arrow in the words");
    await c.close(); }
  if (/<a\b[^>]*iuqer/i.test(readFileSync("out/projects/wannacry/index.html", "utf8"))) bad("the domain is a link");

  // The 3D: each tool dials one more wheel. With the last one both locks open, and with another tool both shut again.
  { const { p, c, faults } = await visit(browser, URL, { motion: true }); await show(p, "#switch"); const locks = () => p.evaluate(() => window.ksw.locks()), rest = () => p.waitForTimeout(1600);
    for (const [i, t] of [...TOOLS.entries(), [0, "strings"]]) { await p.click(`#pick [data-tool=${t}]`); await rest(); const [hero, kill] = await locks(); const right = [...kill.signs].findIndex((d, k) => d !== CODE[k]); if (right !== (i === 3 ? -1 : i + 1)) bad(`3D, ${t}: the wheels say ${kill.signs}`); if (kill.open !== +(i === 3) || Math.abs(kill.p - kill.open) > 0.01) bad(`3D, ${t}: the lock is at ${kill.p}`); if (!!hero.open !== (i === 3)) bad(`3D, ${t}: the lock at the top is ${hero.open ? "open" : "shut"}`); }
    const at = await p.evaluate(() => { const r = document.querySelector("#switch .box").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.7]; }); await p.mouse.click(...at); if (await words(p) !== "imports") bad(`3D: a click on the lock shows ${await words(p)}, not the next tool`);
    // By hand: two clicks on the last wheel, or one pull at it. A click on the open lock shuts it.
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await rest(); let [hero] = await locks(); if (hero.open || hero.signs === CODE) bad("the lock at the top is open before anybody touched it"); if (await p.locator("#top .tip:visible").count() !== 1) bad("3D: no hint at the top");
    const low = await p.evaluate(() => window.ksw.wheel(3, -1)), first = hero.signs; for (let i = 0; i < 2; i++) { await p.mouse.click(...low); await p.waitForTimeout(500); } await rest(); [hero] = await locks(); if (hero.signs !== CODE || !hero.open) bad(`by hand: two clicks turn ${first} into ${hero.signs}, and it is ${hero.open ? "open" : "shut"}`);
    await p.mouse.click(...low); await rest(); [hero] = await locks(); if (hero.open || hero.signs !== first) bad("a click on the open lock doesn't shut it");
    const up = await p.evaluate(() => window.ksw.wheel(3, 0)), above = await p.evaluate(() => window.ksw.wheel(3, 1)); await p.mouse.move(...up); await p.mouse.down(); await p.mouse.move(up[0], up[1] + (above[1] - up[1]) * 1.8, { steps: 6 }); await p.mouse.up(); await rest(); [hero] = await locks(); if (hero.signs === first) bad("a wheel can't be pulled");
    problems.push(...faults); await c.close(); }

  for (const s of ["320x568", "360x740", "1280x800"]) { const { p, c } = await visit(browser, URL, { viewport: size(s), world: false }); for (const t of TOOLS) { await p.click(`#pick [data-tool=${t}]`); const cut = await p.evaluate(t => { const d = document.querySelector(`#said [data-tool=${t}]`), r = d.closest(".fig").getBoundingClientRect(); return [...d.querySelectorAll("p,li,dd,dt")].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > r.right).map(e => e.textContent.slice(0, 30)); }, t); if (cut.length) bad(`${s}, ${t}: cut off: ${cut}`); } await c.close(); }
  { const { p, c } = await visit(browser, URL, { viewport: size("390x844"), world: false }), tall = await p.evaluate(() => document.documentElement.scrollHeight / 844); if (tall > 9.05) bad(`it is ${tall.toFixed(2)} phone screens. The limit is 9`); await c.close(); }
  return problems;
};
