// The dates on /now/, and how far away they are. The page, its script and the tests all read this, so they can't disagree.
// A month is one number: the year times twelve, plus the month. A day is a count of days, so a clock change can't cost one.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], SEASONS = { Spring: [0, 4], Summer: [5, 7], Fall: [7, 11] };
const WHEN = `(${[...MONTHS, ...Object.keys(SEASONS)].join("|")}) (20\\d\\d)`, NAMES = { "B.S.": "B\\.?S", "Co-op": "Co-?op", "M.S.": "M\\.?S" };
const day = (month, date = 1) => Date.UTC(Math.floor(month / 12), month % 12, date) / 864e5;

/** Finds the three dates in his own text. A name with no date in its sentence isn't in the list. */
const stops = text => Object.entries(NAMES).flatMap(([name, as]) => {
  const m = text.match(new RegExp(`\\b${as}\\b[^.]*?\\b${WHEN}`, "i")); if (!m) return []; const [first, last] = SEASONS[m[1]] || Array(2).fill(MONTHS.indexOf(m[1]));
  return [{ name, when: `${m[1]} ${m[2]}`, from: m[2] * 12 + first, to: m[2] * 12 + last }];
}).sort((a, b) => a.from - b.from);
/** Today in Rochester. */
const today = (at = new Date()) => { const [m, d, y] = at.toLocaleDateString("en-US", { timeZone: "America/New_York" }).split("/").map(Number), month = y * 12 + m - 1; return { month, day: day(month, d) }; };
const word = month => MONTHS[month % 12], count = n => n === 1 ? "1 day" : `${n} days`;
const until = (s, now) => day(s.from) - now.day, since = (s, now) => now.day - day(s.to + 1) + 1;
/** The line on a stop: "128 days until May". */
const left = (s, now) => now.month < s.from ? `${count(until(s, now))} until ${word(s.from)}` : now.month > s.to ? `${count(since(s, now))} since ${word(s.to)}` : s.from === s.to ? "This month" : "Right about now";
/** What the plug says in one port. */
const port = (month, plan, now) => {
  const s = plan.find(s => month >= s.from && month <= s.to), at = { from: month, to: month }, name = `${word(month)} ${Math.floor(month / 12)}`;
  if (month < now.month) return s ? `${name}. ${s.name}, if all went to plan.` : `${name}. ${count(since(at, now))} ago.`;
  return `${name}${s ? `: ${s.name.replace(/\.?$/, ".")}` : "."} ${month > now.month ? `${s ? `${word(month)} is ` : ""}${count(until(at, now))} away.` : "That's this month."}${s ? "" : " Nothing here yet."}`;
};
/** The stop that comes next, or the last one when they are all over. */
const next = (plan, now) => plan.find(s => s.to >= now.month) || plan.at(-1);
/** Where the plug starts: in the first month of that stop, or in this one if it is going on. */
const start = (plan, now) => { const s = next(plan, now); return Math.min(s.to, Math.max(s.from, now.month)); };
const over = (plan, now) => plan.every(s => s.to < now.month);
/** After 60 days without a change, the text is old. */
const old = (updated, now) => now.day - Date.parse(updated) / 864e5 > 60;

export { word, stops, today, left, port, next, start, over, old };
