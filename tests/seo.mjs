// What a search engine reads, from the built files: one headline, a title and a description of the page's own, its full address, valid data, and a sitemap that is true.
import { existsSync, readFileSync, readdirSync } from "node:fs"; import path from "node:path";
const SITE = "https://ksw.dev", OUT = "out", text = s => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const file = url => { const p = decodeURIComponent(new URL(url).pathname); return path.join(OUT, p.endsWith("/") ? p + "index.html" : p); };
/** Width and height of a PNG are at the same place in each file. */
const size = f => { const b = readFileSync(f); return b.toString("latin1", 1, 4) === "PNG" ? [b.readUInt32BE(16), b.readUInt32BE(20)].join("x") : "no PNG"; };
const NEEDS = { WebSite: ["name", "url"], ProfilePage: ["mainEntity"], Person: ["name", "url"], BreadcrumbList: ["itemListElement"], BlogPosting: ["headline", "datePublished", "author", "image"] };
export default async () => {
  const problems = [], titles = new Map(), abouts = new Map(), map = readFileSync(`${OUT}/sitemap.xml`, "utf8"), listed = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  const built = readdirSync(OUT, { recursive: true }).filter(f => /(^|\/)index\.html$/.test(f) && !/^(kit|_next)\//.test(f)).map(f => `${SITE}/${f.replace(/index\.html$/, "")}`);
  for (const u of built) if (!listed.includes(u)) problems.push(`${u} is not in the sitemap`);
  for (const u of listed) if (listed.indexOf(u) !== listed.lastIndexOf(u)) problems.push(`${u} is in the sitemap twice`);
  for (const [, d] of map.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) if (!/^\d{4}-\d\d-\d\d/.test(d) || new Date(d) > Date.now() + 864e5) problems.push(`the sitemap has the date ${d}`);
  if (!readFileSync(`${OUT}/robots.txt`, "utf8").includes(`Sitemap: ${SITE}/sitemap.xml`)) problems.push("robots.txt doesn't name the sitemap");
  for (const url of listed) {
    const at = url.slice(SITE.length), bad = x => problems.push(`${at}: ${x}`); if (!url.startsWith(SITE + "/") || !url.endsWith("/")) bad("the address in the sitemap isn't a full one that ends in a slash"); if (!existsSync(file(url))) { bad("it is in the sitemap, but the build didn't make it"); continue; }
    const html = readFileSync(file(url), "utf8"), one = re => { const all = [...html.matchAll(re)]; return all.length === 1 ? text(all[0][1]) : null; }, tag = (k, n) => one(new RegExp(`<meta ${k}="${n}" content="([^"]*)"`, "g"));
    const h1 = (html.match(/<h1[\s>]/g) || []).length; if (h1 !== 1) bad(`${h1} h1`); if (!/<html[^>]* lang="en"/.test(html)) bad("no language");
    const title = one(/<title>([^<]*)<\/title>/g), about = tag("name", "description");
    if (!title || title.length < 12 || title.length > 70 || !title.includes("ksw.dev")) bad(`the title is "${title}"`); if (!about || about.length < 40 || about.length > 165) bad(`the description has ${about?.length ?? 0} letters`);
    for (const [seen, v, what] of [[titles, title, "title"], [abouts, about, "description"]]) { if (seen.has(v)) bad(`the same ${what} as ${seen.get(v)}`); seen.set(v, at); }
    if (one(/<link rel="canonical" href="([^"]*)"/g) !== url) bad("the canonical address is missing or wrong"); if (tag("property", "og:url") !== url) bad(`a shared link points to ${tag("property", "og:url")}`); if (/content="[^"]*noindex/.test(html)) bad("it tells search engines to stay away");
    if (at !== "/" && tag("property", "og:title") === tag("property", "og:site_name")) bad("a shared link has no title of its own"); if (tag("property", "og:description") !== about) bad("a shared link has another description");
    for (const k of [["property", "og:image"], ["name", "twitter:image"]]) { const pic = tag(...k); if (!pic?.startsWith(SITE) || !existsSync(file(pic))) bad(`${k[1]} is ${pic}`); else if (size(file(pic)) !== "1200x630") bad(`${k[1]} is ${size(file(pic))}, not 1200x630`); }
    const types = []; for (const [, raw] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let data; try { data = JSON.parse(raw); } catch { bad("its data isn't valid JSON"); continue; } if (data["@context"] !== "https://schema.org") bad("its data has no context");
      for (const n of data["@graph"] || [data]) { types.push(n["@type"]); for (const k of NEEDS[n["@type"]] || []) if (!n[k]) bad(`${n["@type"]} has no ${k}`); if (/"(telephone|email)"/.test(JSON.stringify(n))) bad("a phone number or a mail address is in its data"); }
      if (data["@type"] === "BreadcrumbList") data.itemListElement.forEach((s, i, all) => { if (s.position !== i + 1 || !s.name || !listed.includes(s.item)) bad(`step ${i + 1} of the way to it is wrong`); if (i === all.length - 1 && s.item !== url) bad("the way to it ends somewhere else"); });
      if (at === "/" && data["@graph"]) { const person = data["@graph"].find(n => n["@type"] === "Person"), page = data["@graph"].find(n => n["@type"] === "ProfilePage"); if (page?.mainEntity["@id"] !== person?.["@id"]) bad("the page isn't about the person"); const shown = [html, readFileSync(`${OUT}/contact/index.html`, "utf8")].join(""); for (const s of person?.sameAs || []) if (!shown.includes(`href="${s}"`)) bad(`${s} is in the data, but nothing links to it`); }
    }
    for (const t of at === "/" ? ["WebSite", "ProfilePage", "Person"] : ["BreadcrumbList"]) if (!types.includes(t)) bad(`no ${t} in its data`);
  }
  if (!/name="robots" content="noindex/.test(readFileSync(`${OUT}/404.html`, "utf8"))) problems.push("404: a search engine may keep it"); return problems;
};
