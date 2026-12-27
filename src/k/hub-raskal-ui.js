// What the Raskal page does without the 3D: the six hops to GitLab, and what my monitoring says right now.
import { $, $$, ksw, picker, say, tell } from "./hub-ui.js";
import { ago, follow, late } from "./feed.js";

const box = $("#trace .box"), img = $("#trace .box img"), phone = $("#trace .box source"), said = $$("#said>li"), names = said.map(e => e.dataset.hop), next = $("#next");
const pick = picker("#pick", "hop", name => {
  ksw.hop = names.indexOf(name); said.forEach((e, i) => e.classList.toggle("mute", i !== ksw.hop)); next.textContent = ksw.hop === names.length - 1 ? "Start over" : "Next hop";
  if (!box.classList.contains("live")) { const at = img.src.replace(/still-hop-\w+/, "still-hop-" + name); if (img.src !== at) { img.src = at; phone.srcset = at.replace(".webp", "-phone.webp"); } }   // the 3D shows it already, so don't load a picture for nothing
  tell("hop", ksw.hop);
});
ksw.hop = 0; ksw.pick = pick; next.hidden = false; next.addEventListener("click", () => pick(names[(ksw.hop + 1) % names.length]));
Object.assign(ksw.cmds, { hop: n => { if (!names.includes(n)) return say(names.join("   ")); pick(n); $("#trace").scrollIntoView(); } });

// Only what the feed says, with its age when it is old. Without a feed there is no line.
follow("/live.json", 60000, d => {
  const lab = d?.lab, list = Array.isArray(lab?.services) ? lab.services : [], old = !Number.isFinite(d?.updated) || d.updated > Date.now() / 1000 + 300 || lab?.stale, out = $("#lab-say");
  out.hidden = !(lab?.total > 0) || !Number.isFinite(lab.up) || old; if (out.hidden) return;
  // No data is not the same as down.
  const off = list.filter(s => s?.state === "down").map(s => s.name), mute = list.filter(s => s?.state === "nodata").map(s => s.name), was = late(d.updated);
  out.textContent = `My monitoring ${was ? "had" : "has"} ${lab.up} of ${lab.total} checks up${was ? " " + ago(d.updated) : " right now"}.${off.length ? ` Down: ${off.join(", ")}.` : ""}${mute.length ? ` No data: ${mute.join(", ")}.` : ""}${was ? " I've heard nothing since." : ""}`;
});
