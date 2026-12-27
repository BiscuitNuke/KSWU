// What the HamLab page does without the 3D: the layers of the rack, and what the feed says about the four servers.
import { $, $$, ksw, picker, say, tell } from "./hub-ui.js";
import { ago, follow, late } from "./feed.js";
import { hosts, listed } from "./hosts.js";

const box = $("#layers .box"), img = $("#layers .box img"), phone = $("#layers .box source"), said = $$("#said>div");
const pick = picker("#pick", "layer", name => {
  ksw.layer = name; for (const d of said) d.classList.toggle("mute", d.dataset.layer !== name);
  if (!box.classList.contains("live") && !img.src.includes(`-${name}.`)) { img.src = img.src.replace(/hamlab-\w+/, "hamlab-" + name); phone.srcset = img.src.replace(".webp", "-phone.webp"); }   // the 3D shows it already, so don't load a picture for nothing
  tell("layer", name);
});
ksw.layer = $("#pick [aria-pressed=true]").dataset.layer; ksw.pick = pick;
Object.assign(ksw.cmds, { layer: n => { if (!said.some(d => d.dataset.layer === n)) return say(said.map(d => d.dataset.layer).join("   ")); pick(n); $("#layers").scrollIntoView(); } });

// The words about the servers come from the feed. That the fourth one is parked is his plan, so it stands there until the feed says something else.
follow("/live.json", 60000, d => {
  if (d?.updated > Date.now() / 1000 + 300) d = null;   // one of the two clocks is wrong, so nobody knows how old it is
  const old = Number.isFinite(d?.updated) && late(d.updated), lab = d?.lab, list = listed(lab), { text } = hosts(lab, old && ago(d.updated));
  $("#hosts-say").textContent = text; $("#parked").hidden = /parked/.test(text) || !!list && list[3] !== "parked";
  ksw.live = !old && !lab?.stale && lab; tell("lab");
});
