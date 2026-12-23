// Reads a public feed. Everything it returns goes on the page as text, with its age.
const STALE = 900;   // older than 15 minutes means that the feed itself stopped
// Clocks differ a little. A time that is more than five minutes ahead is wrong, and then nobody knows how old the numbers are.
const secondsOld = time => { const s = Math.round(Date.now() / 1000 - time); return s < -300 ? Infinity : Math.max(0, s); };
const many = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
/** "2 hours ago", for a time in seconds. */
function ago(time) { const s = secondsOld(time); return s === Infinity ? "a time that isn't here yet" : s < 90 ? "just now" : s < 5400 ? many(Math.round(s / 60), "minute") + " ago" : s < 172800 ? many(Math.round(s / 3600), "hour") + " ago" : many(Math.round(s / 86400), "day") + " ago"; }
/** What to say next to the numbers when the feed is old, or nothing. */
function late(time) { return secondsOld(time) > STALE ? `Feed's stale. These are from ${ago(time)}.` : ""; }
/** Calls show(doc) now and again each `every` ms while the page is in view. A feed that can't be read gives show(null). */
function follow(url, every, show) {
  const read = () => document.hidden || fetch(url, { cache: "no-store" }).then(r => r.ok ? r.json() : null, () => null).catch(() => null).then(show);
  read(); setInterval(read, every); document.addEventListener("visibilitychange", read);
}
export { STALE, secondsOld, ago, late, follow };
