// What the page says about the four servers in the rack. Each word about their state comes from the feed. Without a feed there is no word about it.
// No browser things in here, so a test can go through all cases.
import { n, word } from "./day.js";
const cap = t => t.replace(/^./, c => c.toUpperCase()), are = i => `${word(i)} ${i === 1 ? "is" : "are"}`;
/** The servers one by one, if the feed lists them: on, off, parked, or unknown if nobody can ask it. In the order of the rack. */
export const listed = lab => lab?.hosts?.length === 4 && lab.hosts.every(s => /^(on|off|parked|unknown)$/.test(s)) ? lab.hosts : null;
/** `s` is what the feed says about the servers, `ago` is set when that is old ("2 hours ago"). */
export function hosts(lab, ago) {
  const list = listed(lab), s = (Array.isArray(lab?.services) ? lab.services : []).find(s => s?.name === "PowerEdge hosts"), count = x => list.filter(y => y === x).length, whole = x => Number.isInteger(x) && x >= 0, or0 = x => whole(x) ? x : 0;
  const c = list ? { on: count("on"), of: 4, parked: count("parked"), lost: count("unknown") } : whole(s?.on) && whole(s.of) && s.of > 0 && s.on <= s.of && { on: s.on, of: s.of, parked: Math.min(or0(s.parked), s.of - s.on), lost: or0(s.unknown) };
  const day = Number.isFinite(s?.uptime24) ? s.uptime24 : null, say = (text, state) => ({ title: `${cap(word(c ? c.of : 4))} hosts${state ? ", " + state : ""}`, text });
  // No number and no share of the day: the monitoring has nothing on them, and that is not the same as off.
  if (!lab || s?.state === "nodata" || (!c && (typeof s?.up !== "boolean" || day === null) && !lab.stale)) return say("");
  // stale: the feed runs, but the monitoring behind it doesn't answer, so nobody knows how old this is.
  if (lab.stale) return say("My monitoring doesn't answer right now, so I can't say which ones are on.");
  if (ago) return say(`${c ? c.on ? `${cap(word(c.on))} of ${word(c.of)} ${c.on === 1 ? "was" : "were"} on` : "None of them was on" : `${s.up ? "All" : "Not all"} of them answered`} ${ago}. I've heard nothing since.`);
  // The first feed only says if all of them answer. uptime24 is for all of them together, so it can't be turned into a number of hosts.
  if (!c) return say(s.up ? `All of them answer right now.${day === 100 ? " They did for the last 24 hours too." : ""}` : `Not all of them answer right now. Added up, they answered ${n(Math.round(day))}% of the last 24 hours.`);
  const { on, of, parked, lost } = c, off = Math.max(0, of - on - parked - lost), kept = parked ? cap(are(parked)) + " parked on purpose" : "";
  if (lost === of) return say("");
  if (on === of) return say(`All ${word(of)} ${day === 100 ? "were on for the last 24 hours" : "are on right now"}.`, "all awake");
  if (parked === of) return say(`I parked all ${word(of)} on purpose.`, "all asleep");
  // Its card doesn't answer, so it may be on or off. That is no reason to call it down.
  if (lost && !off) return say(on + parked ? `${cap([on && are(on) + " on", parked && are(parked) + " parked on purpose"].filter(Boolean).join(", "))}. I can't reach the other ${word(lost)} right now.` : `I can't reach ${word(lost)} of them right now.`);
  if (!on && !parked && !lost) return say("None of them is on right now. That's not the plan.", "all down");
  if (!off) return say(`${kept}. The other ${on === 1 ? "one is" : word(on) + " are"} on.`, word(parked) + " asleep");
  return say(parked ? `${kept}, but ${are(off)} down right now.` : `${cap(are(off))} off right now. That's not the plan.`, word(off) + " down");
}
