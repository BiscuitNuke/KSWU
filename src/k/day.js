// What kind of day it was. The build makes the saved day with this, and the browser makes the live one, so both say it in the same way.
// No browser things in here.
const KINDS = ["ssh", "web", "smb", "ics", "other"];   // the order of the five numbers in each hour
// A flood is an hour with this many attacks or more. On the three days of December 2026 that the site has on file, the hours outside
// the flood stay under 650 and the hours inside are above 840. A day with a flood is a loud day.
const FLOOD = 800;
// A day without a flood is only called quiet up to this many attacks in 24 hours.
const QUIET = 2000;
const n = x => x.toLocaleString("en-US"), sum = a => a.reduce((x, y) => x + y, 0), top = hours => Math.max(1, ...hours.map(sum));   // top: the most attacks in one hour
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], word = i => WORDS[i] ?? String(i);
/** The clock in Rochester for each of the 24 hours. The feed counts back in full hours from `end`, not from the last full hour, so the middle of each one names it. */
const clock = end => Array.from({ length: 24 }, (_, i) => new Date((end - (23.5 - i) * 3600) * 1000).toLocaleString("en-US", { timeZone: "America/New_York", hour: "numeric" }).replace(/\s/, " "));
/** How many attacks one small server stands for. The tallest stack has 20 to 50 of them, on a quiet day too. */
const each = hours => { const most = top(hours); for (let k = 1; ; k *= 10) for (const m of [1, 2, 5]) if (most <= m * k * 50) return m * k; };
/** The heaviest run of flood hours, or nothing. One slower hour in the middle doesn't end it. */
function flood(hours) {
  const wet = i => i < 24 && sum(hours[i]) >= FLOOD; let best = null;
  for (let i = 0; i < 24; i++) { if (!wet(i)) continue; const from = i; while (wet(i + 1) || wet(i + 2)) i++; const all = sum(hours.slice(from, i + 1).flat()); if (!best || all > best.all) best = { from, to: i + 1, all }; }
  return best;
}
/** What the section says about a day. `is` is live, stale or gone. */
function story({ hours, end, attacks, desktop }, is) {
  const f = flood(hours), all = `${n(attacks)} attacks in 24 hours.`;
  if (is !== "live") return { title: is === "stale" ? "The feed's asleep. This was the last good day." : "No feed right now. Here's what it looks like on a busy day.", text: all };
  if (!f) return attacks > QUIET ? { title: `${n(attacks)} so far. No loud scanner.`, text: "" } : { title: `Quiet one. Only ${n(attacks)} so far.`, text: "No loud scanner in the last 24 hours." };
  // The feed counts remote desktop for the whole day only. Say it here only if the hours outside the flood can't explain it.
  const outside = sum(hours.map((h, i) => i < f.from || i >= f.to ? h[2] : 0)), long = f.to - f.from;
  // If the day begins in the middle of a flood, nobody knows when it started.
  return { title: `${f.from ? clock(end)[f.from] + ". " : ""}Something found my honeypot.`, text: `${desktop - outside > f.all * 0.8 ? "It hammered my fake remote desktop" : "It kept going"} for ${f.from ? "about" : "at least"} ${word(long)} hour${long > 1 ? "s" : ""}.` };
}
/** Which bar an hour stands on that ended at `at`, when the day ends at `end`. */
const step = (at, end) => Math.max(0, 23 - Math.round((end - at) / 3600));
const good = x => Number.isFinite(x) && x >= 0;
/** The day in a feed, or nothing if one thing in it isn't what it should be. */
const read = d => { const h = d?.hourly_24h; return good(d?.generated) && good(d.delay_s) && good(d.attacks_24h) && d.attacks_24h && Array.isArray(d.honeypots) && h?.length === 24 && h.every(o => o && Object.values(o).every(good)) ? { hours: h.map(o => KINDS.map(k => o[k] || 0)), end: d.generated, attacks: d.attacks_24h, desktop: d.honeypots.find(p => p?.[0] === "rdphoneypot")?.[1] || 0 } : null; };
/** The hour under the slider, in words. */
const hour = (h, name) => `About ${name}: ${sum(h) ? `${n(sum(h))} attack${sum(h) === 1 ? "" : "s"} in an hour, ${n(h[2])} on remote desktop, file shares and databases` : "nothing recorded"}.`;
/** The plain bars: for each hour, how high the black part and the white part are, out of 100. @returns {number[][]} */
const bars = hours => { const most = top(hours); return hours.map(h => [Math.max(h[2] / most * 100, 0.4), (sum(h) - h[2]) / most * 100].map(v => +v.toFixed(2))); };
/** On a wide screen the words stand on the chart, on the side where the bars are low. Which side, and how many bars wide it is. */
const room = hours => { const most = top(hours), tall = hours.map(h => sum(h) > most * 0.3), left = tall.indexOf(true), right = 23 - tall.lastIndexOf(true); return left < right ? ["right", right] : ["left", left]; };
/** The worst hour of the flood that the words are about, or of the day if there is no flood. */
const peak = hours => { const f = flood(hours), all = hours.map((h, i) => !f || i >= f.from && i < f.to ? sum(h) : -1); return all.indexOf(Math.max(...all)); };
export { KINDS, FLOOD, QUIET, n, sum, word, clock, each, flood, story, step, good, read, hour, bars, room, peak };
