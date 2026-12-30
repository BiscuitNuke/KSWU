// Both pages, top to bottom, under the strict content security policy that tests/serve.mjs sends.
import { PAGES, visit } from "./lib.mjs";
export default async browser => { const problems = []; for (const url of PAGES) { const { p, c, faults } = await visit(browser, url), tall = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < tall; y += 700) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(250); } faults.forEach(x => problems.push(url + " " + x)); await c.close(); } return problems; };
