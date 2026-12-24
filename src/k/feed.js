// Reads a public feed. Everything it returns goes on the page as text, with its age.
const STALE = 900;   // older than 15 minutes means that the feed itself stopped
// Clocks differ a little. A time that is more than five minutes ahead is wrong, and then nobody knows how old the numbers are.
const secondsOld = time => { const s = Math.round(Date.now() / 1000 - time); return s < -300 ? Infinity : s; };
/** "2 hours ago", for a time in seconds. */
function ago(time) { const s = secondsOld(time), [each, word] = s < 5400 ? [60, "minute"] : s < 172800 ? [3600, "hour"] : [86400, "day"], n = Math.round(s / each); return s === Infinity ? "a time that isn't here yet" : s < 90 ? "just now" : `${n} ${word}${n === 1 ? "" : "s"} ago`; }
/** What to say next to the numbers when the feed is old, or nothing. */
function late(time) { return secondsOld(time) > STALE ? `Feed's stale. These are from ${ago(time)}.` : ""; }
/** Calls show(doc) now and again each `every` ms while the page is in view. A feed that can't be read gives show(null). */
function follow(url, every, show) {
  const read = () => document.hidden || fetch(url, { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null).then(show);
  read(); setInterval(read, every); document.addEventListener("visibilitychange", read);
}
export { ago, late, follow };
