// Words that would make this anybody's site, model numbers that he wants out, and labels that the new look doesn't use.
import { existsSync, readFileSync, readdirSync } from "node:fs"; import { BASE, PAGES, name } from "./lib.mjs";
const NO = [/\bsolutions?\b/i, /\bleverag\w+/i, /\bpassionate\b/i, /\bcutting[- ]edge\b/i, /\brobust\b/i, /\bseamless\w*/i, /\binnovati\w+/i, /\bbest-in-class\b/i, /\bjourney\b/i, /\bempower\w*/i, /\bsynerg\w+/i, /\bholistic\b/i, /\bworld-class\b/i, /\bnext-level\b/i, /\bthrilled\b/i, /\butiliz\w+/i, /\bI am\b/, /take germany out/i,
  /\b5090\b/, /\bRTX\b/, /→/, /^\d\d \/ /, /\b3-inch\b/, /hover a layer/i];
// A headline that only names a category says nothing.
const LABELS = /^(experience|skills|services|about( me)?|projects|portfolio|education|contact( me)?|testimonials)\.?$/i;
// A maker or a model on an object in 3D. The scenes draw those as text, so look at each text in their files. The names in the page itself may stay.
const MAKERS = /\b(HL15|45 ?Drives|MS-?01|Minisforum|EX4400|Juniper|UDM|UniFi|Ubiquiti|Dell|PowerEdge|EPYC|CyberPower|GL\.iNet|Comet|NVIDIA|GeForce|RTX|EJ25\d|Subaru|CAT6A?)\b/i;
const onObjects = () => [...readdirSync("src/k").filter(f => /^[a-z]+\.js$/.test(f)), ...(existsSync("src/k/hub") ? readdirSync("src/k/hub").map(f => "hub/" + f) : [])].filter(f => f.endsWith(".js")).map(f => f.slice(0, -3)).flatMap(f => [...readFileSync(`src/k/${f}.js`, "utf8").matchAll(/\b(?:fillText|strokeText|say|code|print)\(([^)]*)/g)].filter(m => MAKERS.test(m[1])).map(m => `src/k/${f}.js draws "${m[1].match(MAKERS)[0]}" on an object`));
export default async browser => { const problems = onObjects(), c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage();
  for (const url of PAGES) { await p.goto(BASE + url); const text = await p.evaluate(() => { const w = document.createTreeWalker(document, 4), out = [document.title, document.querySelector("meta[name=description]")?.content || ""]; while (w.nextNode()) if (!w.currentNode.parentElement.closest("script,style")) out.push(w.currentNode.data.trim()); for (const e of document.querySelectorAll("[alt],[aria-label]")) out.push(e.getAttribute("alt") || e.getAttribute("aria-label")); return out.filter(Boolean); });
    for (const h of await p.locator("main :is(h1,h2)").allTextContents()) if (LABELS.test(h.trim())) problems.push(`/${name(url)}: the headline "${h}" only names a category`);
    for (const t of text) for (const rule of NO) if (rule.test(t)) problems.push(`/${name(url)}: "${t.match(rule)[0]}" in "${t.slice(0, 70)}"`); }
  await c.close(); return problems; };
