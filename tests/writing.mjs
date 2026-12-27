// The write-ups. The words are the ones in content/, the hashes are real commits, the contents mark where you are,
// the line on the command bar says how far, and code can be copied. No post has a block of code yet, and there are only a few posts,
// so this test puts a block into a post and more rows into the list on their way to the browser.
import { execFileSync } from "node:child_process"; import { readFileSync, readdirSync } from "node:fs"; import { marked } from "marked";
import { parts } from "../app/writeups/post.ts"; import { done } from "../lib/done.ts"; import { groups } from "../lib/site.ts"; import { BASE, PAGES, size, visit } from "./lib.mjs";
const tight = s => s.replace(/\s+/g, ""), plain = html => html.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const flat = s => s.replace(/\s+/g, " ").trim(), LIST = "writeups/", SAMPLE = '```sh\necho "<one>" && ' + "long ".repeat(60) + "\n```\n";
const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
const change = (c, url, how) => c.route(BASE + url, async r => { const from = await r.fetch(); await r.fulfill({ response: from, body: how(await from.text()) }); });
const files = readdirSync("content/writeups").filter(f => f.endsWith(".md")).map(f => { const [, head, body] = readFileSync("content/writeups/" + f, "utf8").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/), get = k => head.match(new RegExp(`^${k}: *(.*)$`, "m"))?.[1]; return { slug: f.slice(0, -3), title: get("title"), date: get("date"), summary: get("summary"), body }; }).sort((a, b) => b.date.localeCompare(a.date));

export default async browser => {
  const problems = [], posts = PAGES.filter(u => u.startsWith(LIST) && u !== LIST); if (!posts.length && !PAGES.includes(LIST)) return null;
  for (const f of files) { const at = `/writeups/${f.slug}/`; if (!done.includes(at)) problems.push(`${at} is not in lib/done.ts`); if (!groups.some(g => g.pages.some(p => p.href === at))) problems.push(`${at} is not in the Menu`); }

  if (PAGES.includes(LIST)) {
    const bad = x => problems.push(`the list: ${x}`), { p, c, faults } = await visit(browser, LIST), rows = await p.evaluate(() => [...document.querySelectorAll(".log > li")].map(r => ({ at: r.firstElementChild.getAttribute("href"), title: r.querySelector("h2").textContent, about: r.querySelector("p").textContent, date: r.querySelector("time").dateTime, hash: r.querySelector(".when b")?.textContent })));
    files.forEach((f, i) => { const r = rows[i]; if (!r || r.at !== `/writeups/${f.slug}/` || flat(r.title) !== f.title || r.about !== f.summary || r.date !== f.date) bad(`row ${i + 1} is not ${f.slug} as it is in content/`);
      // The hash is a commit that Git knows, and that commit brought the file. A copy without the history shows none.
      const full = r?.hash && git("rev-parse", r.hash); if (r?.hash && !/^[0-9a-f]{7}$/.test(r.hash)) bad(`${r.hash} isn't a short hash`); if (full && !git("show", "--no-renames", "--diff-filter=A", "--name-only", "--format=", full).split("\n").includes(`content/writeups/${f.slug}.md`)) bad(`commit ${r.hash} didn't bring ${f.slug}`); });
    if (rows.length !== files.length) bad(`${rows.length} rows for ${files.length} posts`); if (git("rev-parse", "HEAD") && rows.some(r => !r.hash)) bad("a row has no hash, and the history is here"); if (await p.locator(".tags").count()) bad("a filter for so few posts");
    await p.fill("#cmd", "git log"); await p.keyboard.press("Enter"); const said = await p.locator("#cliout").innerText(); if (!rows.every(r => flat(said).includes(flat(`${r.hash ?? ""} ${r.title}`)))) bad(`git log says "${said.slice(0, 60)}"`); await p.fill("#cmd", "git push"); await p.keyboard.press("Enter"); if (!/only knows git log/.test(await p.locator("#cliout").innerText())) bad("git push has no answer");
    // Without the hash the row still lines up.
    const x = () => p.evaluate(() => [...document.querySelectorAll(".entry h2, .entry time")].map(e => Math.round(e.getBoundingClientRect().left)).join()); const was = await x(); await p.evaluate(() => document.querySelectorAll(".when b").forEach(b => b.remove())); if (await x() !== was) bad("a row without a hash doesn't line up"); faults.forEach(bad); await c.close();
    // Ten times as many posts: a button for each tag.
    const many = await browser.newContext({ viewport: size("390x844"), reducedMotion: "reduce" }), q = await many.newPage(); await change(many, LIST, html => html.replace(/(<ol class="log">)([\s\S]*?)(<\/ol>)/, (_, a, b, d) => a + b.repeat(10) + d)); await q.goto(BASE + LIST); await q.waitForSelector(".tags"); const all = await q.locator(".log > li").count(), left = () => q.locator(".log > li:visible").count();
    await q.locator(".tags button", { hasText: "Honeypot" }).click(); if (all !== files.length * 10 || await left() !== 10) bad(`the filter leaves ${await left()} of ${all} rows`); if (await q.locator(".tags [aria-pressed=true]").innerText() !== "Honeypot") bad("the filter doesn't say what is picked"); await q.locator(".tags button").first().click(); if (await left() !== all) bad("All doesn't bring all rows back"); if (await q.evaluate(() => document.documentElement.scrollWidth > innerWidth)) bad("the filter makes the page scroll sideways"); await many.close();
    // The feed: the same addresses as always, and the full text with full links.
    const xml = await (await fetch(BASE + "writeups/feed.xml")).text(), items = xml.split("<item>").slice(1); files.forEach((f, i) => { const t = items[i] || ""; if (!t.includes(`<link>https://ksw.dev/writeups/${f.slug}/</link>`) || !t.includes(`<guid isPermaLink="true">https://ksw.dev/writeups/${f.slug}/</guid>`)) bad(`the feed has another address for ${f.slug}`); if (!t.includes("<content:encoded>") || /href=&quot;\//.test(t)) bad(`the feed doesn't have all of ${f.slug}`); }); const doc = await browser.newPage(); if (await doc.evaluate(x => new DOMParser().parseFromString(x, "text/xml").querySelector("parsererror")?.textContent, xml)) bad("the feed isn't valid XML"); await doc.close();
  }

  for (const url of posts) {
    const f = files.find(f => `${LIST}${f.slug}/` === url), bad = (s, x) => problems.push(`/${url} ${s}: ${x}`); if (!f) { bad("", "no file for it in content/"); continue; }
    for (const s of ["390x844", "1280x800", "1920x1080"]) for (const js of [true, false]) {
      const { p, c, faults } = await visit(browser, url, { viewport: size(s), motion: js, javaScriptEnabled: js }), say = x => bad(s + (js ? "" : " no scripts"), x), wide = parseInt(s) >= 1200;
      if (await p.locator("#world").count()) say("there is a canvas on a page for reading");
      // Not one word more or less than in the file.
      const text = await p.locator("article").evaluate(e => e.textContent); if (tight(text) !== tight(plain(marked.parse(f.body)))) say("the words are not the ones in the file");
      if (flat(await p.locator("h1").textContent()) !== f.title) say("another title"); if (!(await p.locator(".fell").count())) say("nothing is on orange"); if (await p.locator(".fell").evaluateAll(all => all.some(e => getComputedStyle(e).backgroundColor !== "rgb(242, 133, 13)"))) say("what broke isn't on orange");
      if (await p.locator(".toc a").first().isVisible() !== wide) say(wide ? "the contents don't show" : "the contents are not folded"); if (!wide) { await p.locator(".toc summary").click(); if (!(await p.locator(".toc a").first().isVisible())) say("the contents don't open"); }
      if (await p.locator(".read").evaluate(e => getComputedStyle(e).display !== "none") !== js) say(js ? "no line on the command bar" : "a line that can't move");
      if (js) {
        // The line goes from nothing to all of the width, in one way, and it lies on the command bar.
        const at = () => p.evaluate(() => { const r = document.querySelector(".read").getBoundingClientRect(), b = document.getElementById("cli").getBoundingClientRect(); return { share: r.width / innerWidth, gap: b.top - r.bottom, tall: r.height }; }), seen = [], end = await p.evaluate(() => { const e = document.querySelector("article"); return e.getBoundingClientRect().bottom + scrollY - innerHeight + document.getElementById("cli").offsetHeight; });
        for (const k of [0, .2, .4, .6, .8, 1]) { await p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), Math.ceil(end * k)); await p.waitForTimeout(90); seen.push(await at()); } if (seen[0].share || seen.at(-1).share < .995 || seen.some((x, i) => i && x.share <= seen[i - 1].share)) say(`the line goes ${seen.map(x => x.share.toFixed(2)).join(" ")}`); if (seen.some(x => Math.abs(x.gap) > 1 || Math.abs(x.tall - 3) > .5)) say("the line isn't 3 px on top of the command bar");
        // Each part gets the mark when it is read, and the mark stands beside its name.
        for (const id of parts(marked.parse(f.body)).parts.map(x => x.id)) { await p.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: "instant" }), id); await p.waitForTimeout(wide ? 380 : 90); const on = await p.evaluate(() => { const a = document.querySelectorAll(".toc [aria-current]"), m = document.querySelector(".toc .mark").getBoundingClientRect(), r = a[0]?.getBoundingClientRect(); return { n: a.length, id: a[0]?.hash.slice(1), off: r && Math.round(m.top + m.height / 2 - r.top), high: r?.height }; }); if (on.n !== 1 || on.id !== id) say(`the contents mark ${on.id} at ${id}`); else if (wide && !(on.off > 2 && on.off < on.high)) say(`the mark is ${on.off} px from ${id}`); }
        // Nothing moves with anything but a transform.
        const moved = await p.evaluate(() => [...document.querySelectorAll("main [style]")].flatMap(e => [...e.style]).filter(k => k !== "transform")); if (moved.length) say(`a script sets ${moved.join(", ")}`); faults.forEach(say);
      }
      await c.close();
    }
    // A block of code: a button that copies it, and only the block scrolls sideways.
    for (const s of ["320x568", "1280x800"]) { const c = await browser.newContext({ viewport: size(s), reducedMotion: "reduce", permissions: ["clipboard-read", "clipboard-write"] }), p = await c.newPage(); await change(c, url, html => html.replace("</div></section></article>", parts(marked.parse(SAMPLE)).lead + "</div></section></article>")); await p.goto(BASE + url); const b = p.locator(".code .cp"); if (await b.count() !== 1) { bad(s, "no block of code came through"); await c.close(); continue; } await b.click(); await p.waitForTimeout(100); if (await b.textContent() !== "Copied" || (await p.evaluate(() => navigator.clipboard.readText())).trim() !== marked.lexer(SAMPLE)[0].text.trim()) bad(s, "the button doesn't copy the code"); const w = await p.evaluate(() => { const e = document.querySelector(".code pre"); return [e.scrollWidth > e.clientWidth, document.documentElement.scrollWidth > innerWidth, e.tabIndex]; }); if (!w[0] || w[1] || w[2]) bad(s, "the page scrolls sideways, and not the block of code"); await c.close(); }
  }
  return problems;
};
