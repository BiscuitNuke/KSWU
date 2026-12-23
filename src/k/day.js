// What kind of day it was. The build makes the saved day with this, and the browser makes the live one, so both say it in the same way.
// No browser things in here.
const KINDS = ["ssh", "web", "smb", "ics", "other"];   // the order of the five numbers in each hour
// A flood is an hour with this many attacks or more. On the three days of December 2026 that the site has on file, the hours outside
// the flood stay under 650 and the hours inside are above 840. A day with a flood is a loud day. All other days are quiet.
const FLOOD = 800;
const n = x => x.toLocaleString("en-US"), sum = a => a.reduce((x, y) => x + y, 0);
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], word = i => WORDS[i] ?? String(i);
/** The clock in Rochester for each of the 24 hours. The feed counts back in full hours from `end`, not from the last full hour, so the middle of each one names it. */
const clock = end => Array.from({ length: 24 }, (_, i) => new Date((end - (23.5 - i) * 3600) * 1000).toLocaleString("en-US", { timeZone: "America/New_York", hour: "numeric" }).replace(/\s/, " "));
/** How many attacks one small server stands for. The tallest stack has 20 to 50 of them, on a quiet day too. */
const each = hours => { const most = Math.max(1, ...hours.map(sum)); for (let k = 1; ; k *= 10) for (const m of [1, 2, 5]) if (most <= m * k * 50) return m * k; };
/** The heaviest run of flood hours, or nothing. */
function flood(hours) {
  let best = null; for (let i = 0; i < 24; i++) { if (sum(hours[i]) < FLOOD) continue; const from = i; let all = 0; for (; i < 24 && sum(hours[i]) >= FLOOD; i++) all += sum(hours[i]); if (!best || all > best.all) best = { from, to: i, all }; }
  return best;
}
/** What the section says about a day. `is` is live, stale or saved. */
function story({ hours, end, attacks, desktop }, is) {
  const f = flood(hours), k = each(hours), names = clock(end), servers = `Each little server is ${k === 1 ? "one attack" : n(k) + " attacks"}. Black ones hit remote desktop, file shares and databases, white ones hit everything else.`;
  // Say remote desktop only if nearly all of the flood can be that.
  const long = f && `${desktop > f.all * 0.8 ? "It hammered my fake remote desktop" : "It kept going"} for ${f.from ? "about" : "at least"} ${word(f.to - f.from)} hour${f.to - f.from > 1 ? "s" : ""}.`;
  // If the day begins in the middle of a flood, nobody knows when it started.
  const loud = f && `${f.from ? names[f.from] + ". " : ""}Something found my honeypot.`;
  if (is !== "live") return { title: is === "stale" ? "The feed's asleep. This was the last good day." : "No feed right now. Here's what it looks like on a busy day.", text: `${n(attacks)} attacks in 24 hours. ${servers}` };
  return f ? { title: loud, text: `${long} ${servers}` } : { title: `Quiet one. Only ${n(attacks)} so far.`, text: `No flood in the last 24 hours. ${servers}` };
}
/** The hour under the slider, in words. */
const hour = (h, name) => sum(h) ? `About ${name}: ${n(sum(h))} attack${sum(h) === 1 ? "" : "s"} in an hour, ${n(h[2])} on remote desktop, file shares and databases.` : `About ${name}: nothing recorded.`;
/** The plain bars: for each hour, how high the black part and the white part are, out of 100. @returns {number[][]} */
const bars = hours => { const most = Math.max(1, ...hours.map(sum)); return hours.map(h => [Math.max(h[2] / most * 100, 0.4), (sum(h) - h[2]) / most * 100].map(v => +v.toFixed(2))); };
/** On a wide screen the words lie over the first half of the chart. If a tall hour is there, the chart goes beside the words. */
const beside = hours => { const all = hours.map(sum), most = Math.max(...all); return all.slice(0, 13).some(x => x > most * 0.3); };
const peak = hours => { const all = hours.map(sum); return all.indexOf(Math.max(...all)); };
export { KINDS, FLOOD, n, sum, word, clock, each, flood, story, hour, bars, beside, peak };
