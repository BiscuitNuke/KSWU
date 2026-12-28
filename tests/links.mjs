// Each link inside the site leads somewhere, each #part exists, and each address that ever existed still answers.
import { readFileSync } from "node:fs"; import { BASE, OLD, PAGES, name } from "./lib.mjs";
export default async browser => {
  const problems = [], c = await browser.newContext({ reducedMotion: "reduce" }), p = await c.newPage(), ids = {};
  const live = JSON.parse(readFileSync("tests/feeds/loud/detections.json", "utf8")).rules.map(r => r.id);   // the live feed brings these cards, so they aren't in the file. tests/detections.mjs checks that a link opens them
  for (const u of OLD) { const r = await c.request.get(BASE + u); if (r.status() !== 200) problems.push(`/${u} answers ${r.status()}`); }
  if ((await c.request.get(BASE + "no-such-page/")).status() !== 404) problems.push("a wrong address doesn't answer 404");
  // Each page gets all that it asks for. A font or a picture that was removed shows up here.
  p.on("response", r => { if (r.status() >= 400 && r.url().startsWith(BASE) && !r.request().isNavigationRequest()) problems.push(`${new URL(p.url()).pathname} asks for ${new URL(r.url()).pathname}, which answers ${r.status()}`); }); p.on("pageerror", e => problems.push(`${new URL(p.url()).pathname}: script error: ${e.message.slice(0, 120)}`));
  for (const u of OLD.filter(u => (!u || u.endsWith("/")) && !PAGES.includes(u))) { await p.goto(BASE + u, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); }
  // The share pictures at the addresses that people have already sent around, and the picture in the search data of each page.
  for (const u of ["projects/raskal/", "writeups/one-login/", "matrix/", "attacks/"]) { const r = await c.request.get(BASE + u + "opengraph-image"); if (r.status() !== 200 || r.headers()["content-type"] !== "image/png") problems.push(`/${u}opengraph-image, the first address of the share picture, answers ${r.status()}`); }
  for (const u of [...OLD.filter(u => !u || u.endsWith("/")), ...PAGES]) for (const [, json] of (await (await c.request.get(BASE + u)).text()).matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) for (const [, at] of JSON.stringify(JSON.parse(json)).matchAll(/"image":"https:\/\/ksw\.dev\/([^"]+)"/g)) { const s = (await c.request.get(BASE + at)).status(); if (s !== 200) problems.push(`the search data of /${u} has the picture /${at}, which answers ${s}`); }
  const k = (await (await c.request.get(BASE + "404.html")).text()).match(/\/(k\/[0-9a-f]+\/)/)[1]; for (const f of ["Archivo-OFL", "B612Mono-OFL", "three-MIT"]) if ((await c.request.get(BASE + k + `licenses/${f}.txt`)).status() !== 200) problems.push(`the license ${f} isn't on the site`);
  const has = async (at, id) => { ids[at] ??= [...(await (await c.request.get(BASE + at)).text()).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); return ids[at].includes(id) || at === "detections/" && live.includes(id); };
  for (const url of PAGES) {
    await p.goto(BASE + url, { waitUntil: "load" });
    for (const [href, text] of await p.evaluate(() => [...document.querySelectorAll("a[href]")].map(a => [a.href, a.textContent.trim().slice(0, 30)]))) {
      const u = new URL(href); if (u.origin + "/" !== BASE) continue; const at = u.pathname.slice(1), r = await c.request.get(BASE + at);
      if (r.status() !== 200 && !(at === "404.html")) problems.push(`/${name(url)}: "${text}" leads to /${at}, which answers ${r.status()}`);
      else if (u.hash.length > 1 && !(await has(at, decodeURIComponent(u.hash.slice(1))))) problems.push(`/${name(url)}: "${text}" leads to /${at}${u.hash}, and that part doesn't exist`);
    }
  }
  if (PAGES.includes("")) { await p.goto(BASE); for (const id of ["work", "lab"]) if (!(await p.locator("#" + id).count())) problems.push(`home has no #${id}, and other sites link to it`); }
  await c.close(); return problems;
};
