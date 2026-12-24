// What every project page does without the 3D. A project that needs more has a hub-<slug>-ui.js of its own, which loads this one.
import { $ } from "./ui.js";

// A link to a part inside "All of it" opens it first, also when somebody comes from another page.
const open = () => { const e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), d = e && e.closest("main details"); if (d) { d.open = true; e.scrollIntoView(); } };
addEventListener("hashchange", open); open();

export * from "./ui.js";
/** Buttons that pick one of several things: `group` holds the buttons, and each has its name in `data-<key>`. Up, down, left and right go to the next one. Gives back pick(name). */
export function picker(group, key, show) {
  const all = [...$(group).children], pick = name => { if (!all.some(b => b.dataset[key] === name)) return; for (const b of all) b.ariaPressed = b.dataset[key] === name; show(name); };
  $(group).hidden = false; $(group).addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(b.dataset[key]); });
  $(group).addEventListener("keydown", e => { const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!by) return; e.preventDefault(); const b = all[(all.indexOf(document.activeElement) + by + all.length) % all.length]; b.focus(); pick(b.dataset[key]); });
  return pick;
}
