// The list of projects without the 3D: the filter. It lives in the address, so /projects/#security is a link that you can send.
import { $, $$, calm, ksw, say, tell } from "./ui.js";

const picks = $$("#sift button"), rows = $$(".rows > li"), all = rows.length, asked = () => { let g = ""; try { g = decodeURIComponent(location.hash.slice(1)); } catch { /* a broken address shows all */ } return picks.some(b => b.dataset.g === g) ? g : ""; };
const show = (g, quiet) => {
  let n = 0; for (const r of rows) { r.hidden = !!g && !r.dataset.g.split(" ").includes(g); if (!r.hidden) n++; }
  for (const b of picks) b.ariaPressed = b.dataset.g === g;
  if (!quiet || g) $("#shown").textContent = g ? `Showing ${n} of ${all}` : `Showing all ${all}`; tell("sift", g);
};
// A click replaces the address. Back then leaves the page, and doesn't walk through every button again.
$("#sift").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; history.replaceState(history.state, "", b.dataset.g ? "#" + b.dataset.g : location.pathname); show(b.dataset.g); });
addEventListener("hashchange", () => show(asked()));
show(asked(), true); $("#sift").hidden = false;
// Somebody who comes with a filter in the address wants the list, not the headline. Back and reload keep their own place.
if (asked() && performance.getEntriesByType("navigation")[0]?.type === "navigate") $("#work").scrollIntoView({ behavior: "instant" });

ksw.cmds.clover = () => { const row = $("#work [href*=hambot]"); if (row.closest("li").hidden) picks[0].click(); row.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); say("Clover runs the place."); };
