// My detection rules, from Raskal Detect. The build makes the saved copy with this, and the browser makes the live one, so both say it in the same way.
// No browser things in here.
const LEVEL = { critical: "Critical", high: "High", medium: "Medium", low: "Low", informational: "Info" };   // the worst comes first
const SOURCE = { honeypot: "Honeypot", servers: "Servers", gateway: "Gateway" };
// "offline" in the data: only my own checker has tested it. That is not the same as a rule that runs.
const STATE = { passing: "Passing", failing: "Failing", offline: "Not live yet" };
const OLD = 48 * 3600;   // the tests run once a day. Two missed days mean that something stopped
const has = (o, k) => typeof k === "string" && Object.hasOwn(o, k), whole = x => Number.isSafeInteger(x) && x >= 0, text = (x, most) => typeof x === "string" && !!x.trim() && x.length <= most, orNot = (x, ok) => ok(x) ? x : null;
const RULE = r => has(LEVEL, r?.level) && has(SOURCE, r.source) && has(STATE, r.state) && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(r.id) && text(r.title, 90) && text(r.what, 300) && whole(r.tests) && Array.isArray(r.techniques);
/** The rules in a document, the worst first, or nothing if it isn't one. The feed has checked them already, so this only keeps a wrong value off the page. */
function clean(d) {
  if (d?.schema !== 1 || !whole(d.generated) || !Array.isArray(d.rules)) return null;
  const pot = r => r.source === "honeypot", run = d.last_run, order = Object.keys(LEVEL), seen = new Set();
  const rules = d.rules.slice(0, 200).filter(r => RULE(r) && !seen.has(r.id) && seen.add(r.id)).map(r => ({
    id: r.id, title: r.title, level: r.level, source: r.source, state: r.state, what: r.what, tests: r.tests, techniques: r.techniques.filter(t => /^T\d{4}(\.\d{3})?$/.test(t)),
    blind: orNot(r.blind, x => text(x, 300)), logic: orNot(r.logic, x => text(x, 1500)), sample: orNot(r.sample, x => text(x, 600)),
    day: pot(r) ? orNot(r.hits_24h, whole) : null, month: pot(r) ? orNot(r.hits_30d, whole) : null, last: pot(r) ? orNot(r.last_hit, whole) : null,
  })).sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level) || (a.title < b.title ? -1 : 1));
  return rules.length ? { made: d.generated, rules, tests: d.summary?.tests > 0 && whole(d.summary.tests) ? d.summary.tests : rules.reduce((a, r) => a + r.tests, 0), run: run && [run.t, run.passed, run.failed, run.drift].every(whole) && typeof run.live === "boolean" ? run : null } : null;
}
const n = x => x.toLocaleString("en-US"), date = (time, year) => new Date(time * 1000).toLocaleDateString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", ...(year && { year: "numeric" }) });
/** The four numbers at the top, each with its label. */
const facts = ({ rules, tests, run }) => [[n(rules.length), "rules"], [n(tests), "tests"], [run ? date(run.t) : "–", "last test run"], [run ? `${n(run.passed)}/${n(run.passed + run.failed)}` : "–", !run ? "passing" : run.live ? "passing on the live server" : "passing in my own checker"]];
/** Where the last run happened, and what it doesn't prove. */
const where = ({ run }) => !run ? "I don't have a test run to show yet." : (run.live ? "The last run was on my live Wazuh." : "The last run was in my own checker, so it says nothing about the live server yet.") + (run.live && run.drift ? ` ${n(run.drift)} ${run.drift === 1 ? "rule there doesn't" : "rules there don't"} match my repo right now.` : "");
const stale = ({ run }, now) => !!run && Math.abs(now - run.t) > OLD;
const many = k => `${n(k)} ${k === 1 ? "test" : "tests"}`;
const tested = (r, run) => r.state === "offline" ? `${many(r.tests)}, in my own checker only. It isn't on the live server yet.` : r.state === "failing" ? `${many(r.tests)}, and at least one of them fails. Don't count on this rule right now.` : `Passed ${r.tests === 1 ? "its test" : `all ${many(r.tests)}`} on my live Wazuh${run?.live ? ` on ${date(run.t)}` : ""}.`;
/** How often it fired. Only honeypot rules have that. */
const hits = (r, made) => r.source !== "honeypot" ? "" : r.day === null || r.month === null ? "No count yet." : `${n(r.day)} in 24 hours and ${n(r.month)} in 30 days, counted ${date(made)}.${r.last ? ` The last one was on ${date(r.last)}.` : ""}`;
/** What the matrix says behind the name of a rule. */
const short = (r, run) => r.state === "offline" ? "not live yet" : r.state === "failing" ? "failing right now" : `passed its tests${run?.live ? ` ${date(run.t)}` : ""}`;
export { LEVEL, SOURCE, STATE, clean, date, facts, hits, short, stale, tested, where };
