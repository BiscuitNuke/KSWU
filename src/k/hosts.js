// What the page says about the four servers in the rack. Each word about their state comes from the feed. Without a feed there is no word about it.
// No browser things in here, so a test can go through all cases.
import { n, word } from "./day.js";
const cap = t => t.replace(/^./, c => c.toUpperCase()), are = (i, one, more) => `${word(i)} ${i === 1 ? one : more}`;
/** The servers one by one, if the feed lists them: on, off or parked, in the order of the rack. */
export const listed = lab => lab?.hosts?.length === 4 && lab.hosts.every(s => /^(on|off|parked)$/.test(s)) ? lab.hosts : null;
/** `s` is what the feed says about the servers, `ago` is set when that is old ("2 hours ago"). */
export function hosts(lab, ago) {
  const list = listed(lab), s = Array.isArray(lab?.services) ? lab.services.find(s => s?.name === "PowerEdge hosts") : null, count = x => list.filter(y => y === x).length, whole = x => Number.isInteger(x) && x >= 0;
  const c = list ? { on: count("on"), of: 4, parked: count("parked") } : whole(s?.on) && whole(s.of) && s.of > 0 && s.on <= s.of ? { on: s.on, of: s.of, parked: Math.min(whole(s.parked) ? s.parked : 0, s.of - s.on) } : null;
  const day = Number.isFinite(s?.uptime24) ? s.uptime24 : null, title = `${cap(word(c?.of ?? 4))} hosts`;
  // No number and no share of the day: the monitoring has nothing on them, and that is not the same as off.
  if (!lab || (!c && (typeof s?.up !== "boolean" || day === null) && !lab.stale)) return { title, text: "" };
  // stale: the feed runs, but the monitoring behind it doesn't answer, so nobody knows how old this is.
  if (lab.stale) return { title, text: "My monitoring doesn't answer right now, so I can't say which ones are on." };
  if (ago) return { title, text: `${c ? c.on ? `${cap(word(c.on))} of ${word(c.of)} answered` : "None of them answered" : s.up ? "All of them answered" : "Not all of them answered"} ${ago}. I've heard nothing since.` };
  // The first feed only says if all of them answer. uptime24 is for all of them together, so it can't be turned into a number of hosts.
  if (!c) return { title, text: s.up ? `All of them answer right now.${day === 100 ? " They did for the last 24 hours too." : ""}` : `Not all of them answer right now. Added up, they were on ${n(Math.round(day))}% of the last 24 hours.` };
  const { on, of, parked } = c, off = of - on - parked;
  if (on === of) return { title: `${title}, all awake`, text: day === 100 ? `All ${word(of)} answered for the last 24 hours.` : `All ${word(of)} answer right now.` };
  if (parked === of) return { title: `${title}, all asleep`, text: `I parked all ${word(of)} on purpose.` };
  if (!on && !parked) return { title: `${title}, no answer`, text: "None of them answers right now. That's not the plan." };
  if (!off) return { title: `${title}, ${word(parked)} asleep`, text: `${cap(are(parked, "is", "are"))} parked on purpose. ${on === 1 ? "The other one answers." : `The other ${word(on)} answer.`}` };
  return { title: `${title}, ${word(off)} down`, text: `${parked ? `${cap(are(parked, "is", "are"))} parked on purpose, but ${are(off, "is", "are")} down right now.` : `${cap(are(off, "doesn't", "don't"))} answer right now. That's not the plan.`}` };
}
