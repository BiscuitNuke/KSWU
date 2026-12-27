// The small things that make the controls feel solid. Nobody asks for them, so nobody notices when one breaks.
import { createHash } from "node:crypto"; import { readFileSync } from "node:fs"; import { BASE, PAGES, name, scenes, show, size, visit } from "./lib.mjs";
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
const ground = () => { window.ground = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor, m = c.match(/[\d.]+/g); if (m.length < 4 || +m[3] > 0.5) return c; } return "rgb(7, 6, 6)"; }; };

/** Tab through the page. Each thing shows a ring of 3 px that you can see on what is behind it, and the command bar never covers it. */
async function focus(p, bad) {
  await p.evaluate(ground); const seen = new Set(); await p.evaluate(() => scrollTo(0, 0));
  for (let i = 0; i < 120; i++) {
    await p.keyboard.press("Tab"); const f = await p.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null; e.dataset.n ??= String(window.nth = (window.nth || 0) + 1);
      const site = document.getElementById("site"), ring = e.id === "cmd" ? e.form : e, css = getComputedStyle(ring), r = ring.getBoundingClientRect(), out = e.id !== "cmd" && parseFloat(css.outlineOffset) >= 0, d = out ? 5.5 : -5.5, w = document.documentElement.clientWidth;
      const at = (x, y) => { const t = document.elementsFromPoint(x, y).find(q => !q.closest("#world,[data-tag],.boot")); return t ? window.ground(t) : null; };
      const sides = out ? [at(r.left - d, r.top + r.height / 2), at(Math.min(w - 1, r.right + d), r.top + r.height / 2), at(r.left + r.width / 2, r.top - d), at(r.left + r.width / 2, r.bottom + d)].filter(Boolean) : [window.ground(ring)];
      const bar = document.getElementById("cli").getBoundingClientRect(), under = !e.closest("#cli,#site,.skip") && r.bottom > bar.top + 1 && r.height < bar.top;
      return { n: e.dataset.n, what: `${e.tagName.toLowerCase()} "${(e.textContent || e.id).trim().slice(0, 24)}"`, style: e.id === "cmd" ? (css.boxShadow !== "none" ? "solid" : "none") : css.outlineStyle, width: e.id === "cmd" ? 3 : parseFloat(css.outlineWidth), color: e.id === "cmd" ? css.boxShadow : css.outlineColor, sides, under, open: site.matches(":popover-open") };
    });
    if (!f) continue; if (seen.has(f.n)) break; seen.add(f.n);
    if (f.style !== "solid" || f.width !== 3) bad(`${f.what} has no focus ring of 3 px`); else { const good = f.sides.filter(s => ratio(rgb(f.color), rgb(s)) >= 3).length; if (good < f.sides.length * 0.7) bad(`you can't see the focus ring of ${f.what}`); }
    if (f.under) bad(`the command bar covers ${f.what} when it has the focus`);
  }
  if (seen.size < 5) bad(`only ${seen.size} things can be reached with Tab`);
}

/** The shape of a page: the slant, the room above the header, no gap below the footer, one angle on every button, and long words that break. */
async function shape(browser, url, bad) {
  for (const s of ["320x568", "390x844", "768x1024", "1280x800", "2560x1440"]) {
    const { p, c } = await visit(browser, url, { viewport: size(s), world: false });
    for (const x of await p.evaluate(async () => {
      const out = [], box = e => e.getBoundingClientRect(), top = document.getElementById("top"), end = box(document.querySelector("main ~ footer, footer")).bottom + scrollY, bar = document.getElementById("cli").offsetHeight, page = document.documentElement, slab = top.querySelector(".slab");
      if (!slab || getComputedStyle(slab).clipPath === "none" && innerWidth >= 700) out.push("the opening has no slant"); const link = [...document.querySelectorAll(".bar a")].find(a => a.offsetHeight); if (box(link).top + scrollY < 7) out.push("no room for a focus ring above the header");
      const gap = page.scrollHeight - bar - end; if (Math.abs(gap) > 2) out.push(`${Math.round(gap)} px between the footer and the command bar`);
      for (const b of document.querySelectorAll("main .btn:not(.two)")) { if (!b.offsetHeight) continue; const cut = getComputedStyle(b, "::before").clipPath.match(/polygon\(([\d.]+)px/)?.[1], a = cut / b.offsetHeight; if (!(a > .22 && a < .29)) out.push(`the cut of a button is ${cut} px at ${b.offsetHeight} px high, so its angle is off`); }
      const st = [...document.querySelectorAll(".status")].flatMap(e => { const base = [...e.children].map(q => { const m = document.createElement("i"); m.style.cssText = "display:inline-block;width:0;height:0"; q.append(m); const y = box(m).bottom; m.remove(); return [box(q).top, y]; }); return base.slice(1).filter(b => Math.abs(b[1] - base[0][1]) < 12 && Math.abs(b[1] - base[0][1]) > 1); }); if (st.length) out.push("the words of a status don't share a line");
      for (const e of document.querySelectorAll(".open dl.num")) if (innerWidth >= 600 && new Set([...e.querySelectorAll("dd")].map(d => Math.round(box(d).top))).size > 1) out.push("the facts of the opening are not on one line");
      if (innerWidth < 600) for (const e of document.querySelectorAll("dl.num")) if (new Set([...e.querySelectorAll("dd")].map(d => Math.round(box(d).left))).size > 1) out.push("the facts are not in one column");
      for (const f of document.querySelectorAll(".flows li")) if (innerWidth >= 900 && box(f.children[2]).left - box(f.children[1]).left > 480) out.push("the verdict and the reason are too far apart");
      for (const f of document.querySelectorAll("figcaption")) { const [t, n] = f.children; if (n && box(n).top > box(t).top + 4 && Math.abs(box(n).left - box(t).left) > 2) out.push("the note of a figure hangs on the right on its own line"); }
      const lines = [...document.querySelectorAll(".trace > span")]; for (const l of lines) if (box(l).height > 2 * parseFloat(getComputedStyle(l).fontSize)) out.push(`a hop of the trace breaks: ${l.textContent.trim()}`);
      const foot = [...document.querySelectorAll(".foot a")], rows = Map.groupBy(foot, a => Math.round(box(a).top)); if (rows.size > 1 && [...rows.values()].at(-1).length < 2) out.push("one link of the footer stands alone on a line");
      for (const e of document.querySelectorAll("h1,h2,h3")) { const w = document.createTreeWalker(e, 4), r = document.createRange(); while (w.nextNode()) for (const m of w.currentNode.data.matchAll(/[^\s-]+/g)) { r.setStart(w.currentNode, m.index); r.setEnd(w.currentNode, m.index + m[0].length); if (new Set([...r.getClientRects()].map(q => Math.round(q.top))).size > 1) out.push(`the headline "${e.textContent}" breaks inside a word`); } }
      const h = document.querySelector("h1"), was = h.textContent; h.textContent = "x".repeat(70); if (page.scrollWidth > innerWidth) out.push("a long word makes the page scroll sideways"); h.textContent = was; return out;
    })) bad(`${s}: ${x}`);
    await p.click("#menu"); await p.fill("#cmd", "zzz"); if (await p.evaluate(() => { const f = document.getElementById("found"), r = document.createRange(), t = f.firstChild; const rows = new Set(), words = [...t.data.matchAll(/\S+/g)]; return words.some(w => { r.setStart(t, w.index); r.setEnd(t, w.index + w[0].length); rows.add(1); return new Set([...r.getClientRects()].map(q => Math.round(q.top))).size > 1; }); })) bad(`${s}: a word breaks in "No page."`);
    await p.fill("#cmd", ""); if (await p.evaluate(() => { const i = document.getElementById("cmd"), g = document.createElement("canvas").getContext("2d"); g.font = getComputedStyle(i).font; const css = getComputedStyle(i); return g.measureText(i.placeholder).width > i.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) + 1; })) bad(`${s}: the hint in the command bar is cut off`);
    await c.close();
  }
}

export default async browser => {
  const problems = [];
  for (const url of PAGES) {
    const here = x => problems.push(`/${name(url)}: ${x}`);
    for (const s of ["390x844", "1280x800"]) { const { p, c } = await visit(browser, url, { viewport: size(s), world: false }); await focus(p, x => here(`${s}: ${x}`)); await c.close(); }

    const { p, c, faults } = await visit(browser, url, { world: false, permissions: ["clipboard-read", "clipboard-write"] }); await p.evaluate(ground); const say = async t => { await p.fill("#cmd", t); await p.keyboard.press("Enter"); return p.locator("#cliout").innerText(); };
    // Selected text is the opposite of its section.
    for (const x of await p.evaluate(() => [...document.querySelectorAll("h1,h2,h3,p,li,dd,dt,pre,code,b,span")].filter(e => e.checkVisibility() && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !e.closest("button,.btn")).map(e => { const s = getComputedStyle(e, "::selection"); return [e.textContent.trim().slice(0, 24), s.backgroundColor, s.color, window.ground(e)]; }))) if (ratio(rgb(x[1]), rgb(x[3])) < 3 || ratio(rgb(x[1]), rgb(x[2])) < 4.5) { here(`selected text doesn't stand out: "${x[0]}"`); break; }
    await p.evaluate(() => document.querySelector("main details")?.setAttribute("open", ""));   // a copy button can be in a part that is folded
    // A press moves on the way down.
    for (const b of await p.locator("main .btn:visible,main .cp:visible,#menu").all()) { await b.scrollIntoViewIfNeeded(); const q = await b.boundingBox(), y = () => b.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().top; }), was = await y(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); const now = await y(); await p.mouse.move(2, 300); await p.mouse.up(); if (now - was < 1.5) here(`"${await b.textContent()}" doesn't move when you press it`); }
    // A link gets a thicker line, and nothing else changes.
    const link = p.locator("main p a, .foot a").first(), look = () => link.evaluate(e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return [s.textDecorationThickness, [s.color, r.left, r.top + scrollY, r.width, r.height].join()]; }); if (await link.count()) { await p.mouse.move(2, 2); const a = await look(); await link.hover(); const b = await look(); if (parseFloat(b[0]) <= parseFloat(a[0])) here("a link looks the same with the mouse on it"); if (a[1] !== b[1]) here("a link changes its color or its place with the mouse on it"); }
    // A row turns fully orange, and its words stay where they are.
    const row = p.locator(".k a.row").first(); if (await row.count()) { const look = () => row.evaluate(e => [getComputedStyle(e).backgroundColor, [...e.querySelectorAll("h3,p,b,i")].map(x => { const t = document.createRange(); t.selectNodeContents(x); const r = t.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width]; }).join()]); await row.scrollIntoViewIfNeeded(); await p.mouse.move(2, 2); const a = await look(); await row.hover(); await p.waitForTimeout(250); const b = await look(); if (b[0] !== "rgb(242, 133, 13)") here(`a row turns ${b[0]}, not orange`); if (a[1] !== b[1]) here("the words of a row move with the mouse on it"); }
    // The command bar has an orange line on top, so an orange ring would melt into it. A button keeps its cut with the focus. The next link is black until you point at it.
    await p.focus("#cmd"); if (await p.evaluate(() => { const f = getComputedStyle(document.getElementById("cli")); return f.boxShadow.startsWith(f.borderTopColor); })) here("the ring of the command bar has the color of its line");
    const main = p.locator("main .btn:not(.two)").first(); if (await main.count()) { await main.focus(); if (!/polygon/.test(await main.evaluate(e => getComputedStyle(e, "::before").clipPath))) here("a button loses its slant with the focus"); }
    const next = p.locator(".next"); if (await next.count()) { const back = () => next.evaluate(e => getComputedStyle(e).backgroundColor); await p.mouse.move(2, 2); await p.evaluate(() => document.activeElement.blur()); const a = await back(); await next.hover(); const b = await back(); if (a !== "rgb(7, 6, 6)" || b !== "rgb(242, 133, 13)") here(`the next link is ${a}, and ${b} with the mouse on it`); }
    // A copy button says so, keeps its width, and goes back after 2 seconds.
    const copy = p.locator("main .cp:visible").first(); if (await copy.count()) { const w = (await copy.boundingBox()).width, was = await copy.textContent(); await copy.click(); await p.waitForTimeout(150); if (await copy.textContent() !== "Copied") here(`the copy button says "${await copy.textContent()}"`); if ((await copy.boundingBox()).width !== w) here("the copy button changes its width"); if (await p.evaluate(() => navigator.clipboard.readText()) !== await copy.evaluate(b => b.dataset.copy ?? b.previousElementSibling.textContent)) here("the copy button copies something else"); await p.waitForTimeout(2100); if (await copy.textContent() !== was) here("the copy button doesn't go back"); }
    // The Menu keeps no memory. Escape closes the top thing only.
    await say("help"); await p.click("#menu"); if (await p.locator("#cliout").isVisible()) here("an answer stays on top of the Menu"); await p.fill("#cmd", "ham"); await p.evaluate(() => { document.querySelector("#site .list").scrollTop = 200; }); await p.keyboard.press("Escape"); if (await p.locator("#site").isVisible()) here("Escape doesn't close the Menu"); await p.click("#menu");
    if (await p.evaluate(() => document.querySelector("#site .list").scrollTop || document.getElementById("cmd").value || document.querySelector("#site[data-find]"))) here("the Menu remembers the last time"); await p.keyboard.press("Escape"); await say("help"); await p.keyboard.press("Escape"); if (await p.locator("#cliout").isVisible()) here("Escape doesn't close an answer");
    // The jokes, and less motion.
    for (const [cmd, line] of [["sudo", "nice try. it's a YubiKey."], ["exit", "there's no exit. there's a back button."], ["boot", "booted. (you asked for less motion, so no show)"]]) { const t = await say(cmd); if (t !== line) here(`${cmd} says "${t}"`); }
    // Numbers that can change keep their width.
    if (await p.evaluate(() => [...document.querySelectorAll(".num,.num :is(b,dd),.row b:not(.word),output,#clock,[data-feed]")].some(e => !/tabular/.test(getComputedStyle(e).fontVariantNumeric)))) here("a number isn't in tabular figures");
    // The tab, and what a shared link shows.
    if (!/^.+ \| ksw\.dev$/.test(await p.title())) here(`the tab says "${await p.title()}"`);
    const card = await p.locator('meta[property="og:image"]').getAttribute("content", { timeout: 1000 }).catch(() => null); if (!card) here("a shared link shows no picture"); else { const r = await c.request.get(BASE + new URL(card).pathname.slice(1)); if (r.status() !== 200 || !/^image\//.test(r.headers()["content-type"])) here(`the share picture ${card} doesn't load`); }
    if (await p.locator('link[type="application/rss+xml"]').count() !== 1) here("no link to the feed of the write-ups");
    // Back puts you at the same place.
    const y = await p.evaluate(() => { scrollTo({ top: document.documentElement.scrollHeight * 0.4, behavior: "instant" }); return scrollY; }); await p.waitForTimeout(200); const away = url === "contact/" ? "/now/" : "/contact/"; await p.evaluate(to => document.querySelector(`.foot a[href="${to}"]`).click(), away); await p.waitForURL("**" + away); await p.waitForTimeout(500); await p.goBack(); await p.waitForTimeout(700); const back = await p.evaluate(() => scrollY); if (Math.abs(back - y) > 2) here(`Back ends at ${Math.round(back)} px, not at ${Math.round(y)}`);
    faults.forEach(here); await c.close();
    // The same with the 3D on. Chrome used to take the canvas as the place to come back to, and ended at the top. The hints are not there yet on the way back, so it is not the same number.
    { const { p, c } = await visit(browser, url, { motion: true }); if (await p.locator("#world").count()) { const y = await p.evaluate(() => { scrollTo({ top: document.documentElement.scrollHeight * 0.4, behavior: "instant" }); return scrollY; }); await p.waitForTimeout(900); const was = await p.evaluate(() => scrollY); await p.evaluate(() => document.querySelector('.foot a[href="/now/"]').click()); await p.waitForURL("**/now/"); await p.waitForTimeout(400); await p.goBack(); let back = -1; for (let k = 0; k < 20 && back < was * 0.8; k++) { await p.waitForTimeout(300); back = await p.evaluate(() => scrollY); } if (back < was * 0.8) here(`with the 3D, Back ends at ${Math.round(back)} px, not at ${Math.round(was)}`); } await c.close(); }

    await shape(browser, url, here);

    // A finger: sideways turns the object and never the page. Up and down scrolls the page and never turns the object.
    const phone = await visit(browser, url, { viewport: size("390x844"), hasTouch: true, isMobile: true }), t = phone.p, all = await scenes(t); for (const id of all) await show(t, id);   // a scene is only built when it comes into view
    const held = t.locator(".box.grab,.ob.grab").first();
    if (all.length && !await held.count()) console.log(`     /${name(url)}: nothing here turns by hand`);
    if (await held.count()) {
      const cdp = await phone.c.newCDPSession(t), swipe = async (dx, dy) => { const at = await held.evaluate(e => { e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await t.waitForTimeout(300); const was = await t.evaluate(() => { window.moved = 0; document.querySelector(".box.grab,.ob.grab").addEventListener("pointermove", () => { window.moved++; }); return scrollY; }), touch = (type, k) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: at[0] + dx * k, y: at[1] + dy * k }] }); await touch("touchStart", 0); for (let i = 1; i <= 10; i++) { await touch("touchMove", i / 10); await t.waitForTimeout(16); } await touch("touchEnd"); await t.waitForTimeout(400); return { page: Math.abs(await t.evaluate(() => scrollY) - was), object: await t.evaluate(() => window.moved) }; };
      const side = await swipe(-120, 0), up = await swipe(0, -160); if (side.page > 1) here(`a sideways pull scrolls the page by ${Math.round(side.page)} px`); if (side.object < 5) here("a sideways pull doesn't reach the object"); if (up.page < 60) here("a swipe up over an object doesn't scroll the page"); if (up.object > 4) here("a swipe up turns the object");
    }
    await phone.c.close();
  }
  // Its hops come in one by one, once, within about a second. With less motion they are just there.
  if (PAGES.includes("404.html")) for (const motion of [true, false]) { const c = await browser.newContext({ reducedMotion: motion ? "no-preference" : "reduce", viewport: size("1280x800") }), p = await c.newPage(); await p.goto(BASE + "nope/", { waitUntil: "domcontentloaded" }); const seen = await p.evaluate(() => { const l = [...document.querySelectorAll(".trace > span")], out = [], n = () => l.filter(x => getComputedStyle(x).visibility === "visible").length; return new Promise(ok => { const t = performance.now(), f = () => { out.push(n()); performance.now() - t < 1700 ? requestAnimationFrame(f) : ok({ out, all: l.length }); }; f(); }); }); if (seen.out.at(-1) !== seen.all) problems.push("404: a hop never shows"); if (motion ? new Set(seen.out).size < 4 || seen.out.some((x, i) => i && x < seen.out[i - 1]) : seen.out.some(x => x !== seen.all)) problems.push(`404: the hops ${motion ? "don't come in one by one" : "move, and the visitor asked for less motion"}`); await c.close(); }
  // The page for a wrong address says the address back, as text and not too much of it.
  if (PAGES.includes("404.html")) for (const [path, want] of [["no/such/<b>page</b>/", "/no/such/<b>page</b>/"], ["a".repeat(200), "/" + "a".repeat(58) + "…"]]) { const { p, c, faults } = await visit(browser, encodeURI(path), { world: false }), t = await p.locator("#typed").textContent({ timeout: 2000 }).catch(() => "no page"); if (t !== want) problems.push(`404: it says "${t.slice(0, 70)}", not "${want.slice(0, 70)}"`); faults.forEach(x => problems.push(`404: ${x}`)); await c.close(); }
  // The fingerprint that the site prints is the one of the key that it serves (RFC 9580: SHA-1 over the first packet).
  const key = Buffer.from(readFileSync("public/pgp.asc", "utf8").split(/\r?\n\r?\n/)[1].split("\n=")[0], "base64"), long = key.subarray(2, 2 + key[1]), print = createHash("sha1").update(Buffer.from([0x99, 0, long.length])).update(long).digest("hex").toUpperCase();
  for (const f of ["humans.txt", "contact/"]) { const r = await fetch(BASE + f), all = (await r.text()).replace(/<[^>]*>|\s/g, ""); if (!all.includes(print)) problems.push(`/${f} doesn't have the fingerprint of public/pgp.asc`); }
  return problems;
};
