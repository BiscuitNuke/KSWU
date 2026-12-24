// What the Baja page does without the 3D: a number on the drawing lights its place on the truck and its line in the list.
import { $, $$, ksw, say } from "./hub-ui.js";

const sheet = $(".manual"), all = $$(".manual [data-n]"), lines = $$(".manual tr[data-n]"), told = $("#told"); sheet.dataset.js = "";
const pick = (n, from) => {
  const row = lines.find(r => r.dataset.n === n); if (!row) return; const off = from && row.classList.contains("on");   // the same number again puts it out
  for (const e of all) { const on = !off && e.dataset.n === n; e.classList.toggle("on", on); if (e.matches("a")) on ? e.setAttribute("aria-current", "true") : e.removeAttribute("aria-current"); }
  sheet.classList.toggle("picked", !off); told.textContent = off ? "" : `${row.cells[1].textContent}. ${row.cells[2].textContent}`;
  if (!off && from !== "row" && matchMedia("(min-width:1100px)").matches) row.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
};
sheet.addEventListener("click", e => { const a = e.target.closest("a[data-n]"), row = e.target.closest("tr[data-n]"); if (a) { e.preventDefault(); pick(a.dataset.n, "knob"); } else if (row && !String(getSelection())) pick(row.dataset.n, "row"); });
ksw.part = n => pick(String(n)); if (/^#item-\d$/.test(location.hash)) pick(location.hash.slice(6));
Object.assign(ksw.cmds, { part: n => { if (!lines.some(r => r.dataset.n === n)) return say("part 1   to   part " + lines.length); pick(n); sheet.scrollIntoView(); } });
