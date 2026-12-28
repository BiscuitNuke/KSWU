// The ATT&CK matrix: the counts from the feed, the filter, one tactic at a time on a small screen, and the keys. The browser itself can open a cell.
import { $, $$, calm, ksw, say } from "./ui.js";
import { ago, follow, late } from "./feed.js";
import { good, n } from "./day.js";
import { clean, short } from "./detect.js";

const at = id => document.getElementById(id), KINDS = ["all", "stopped", "caught", "gaps", "seen"], wide = matchMedia("(min-width:1100px)");
const tacs = $$(".tac"), pick = $("#tactic"), first = pick.value;
const cells = $$("#matrix summary").map(top => { const box = top.parentElement, li = box.parentElement; return { id: top.id, top, box, li, panel: box.lastElementChild, tac: li.closest(".tac"), is: li.dataset.is.split(" "), by: (li.dataset.c || "").split(" ") }; });
const find = id => cells.find(c => c.id === id), control = id => at("controls").querySelector(`button[data-c="${CSS.escape(id)}"]`);
const hash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };   // a broken address shows all
const address = id => history.replaceState(history.state, "", id ? "#" + id : location.pathname);   // Back leaves the page and doesn't walk through every cell again

/* ── Which cells show ────────────────────────────────────── */
let show = "all", seen = {};   // show: one of KINDS, or the id of a control
const fits = c => show === "all" || (show === "seen" ? !!seen[c.id] : KINDS.includes(show) ? c.is.includes(show) : c.by.includes(show));
/** Hides what doesn't fit, and on a small screen every tactic but one. A filter shows all of its tactics, as it has few cells in each. */
const draw = (what, tactic) => {
  show = what; let shown = 0;
  for (const c of cells) { c.li.hidden = !fits(c); if (c.li.hidden) c.box.open = false; else shown++; }
  for (const t of tacs) { const many = t.querySelectorAll("li:not([hidden])").length, o = pick.querySelector(`[value="${t.id}"]`); o.disabled = !many; t.toggleAttribute("data-off", !many || !!tactic && t.id !== tactic); t.toggleAttribute("data-none", !many); }
  pick.value = tactic; for (const id of KINDS) at(id).ariaPressed = id === show;
  at("matrix").toggleAttribute("data-some", show !== "all"); const name = !KINDS.includes(show) && at(show).querySelector("h4").firstChild.data;
  $("#shown").textContent = show === "all" ? "" : `Showing ${shown} of ${cells.length}${name ? `, the ones that ${name} covers` : ""}.`;
};
const filter = id => { draw(id, id === "all" ? first : ""); };
const top = () => at("matrix").scrollIntoView({ behavior: calm ? "auto" : "smooth" });

/* ── Open and close ──────────────────────────────────────── */
/** Opens one cell and closes the last one. The cell that you tapped stays where it is, and the focus goes into what opened. */
const open = c => {
  const was = c.top.getBoundingClientRect().top; for (const o of cells) if (o !== c) o.box.open = false; c.box.open = true;
  scrollBy({ top: c.top.getBoundingClientRect().top - was, behavior: "instant" }); c.panel.focus({ preventScroll: true });
  const over = c.panel.getBoundingClientRect().bottom + 12 - at("cli").getBoundingClientRect().top, room = c.top.getBoundingClientRect().top - 12;
  if (over > 0 && room > 0) scrollBy({ top: Math.min(over, room), behavior: calm ? "auto" : "smooth" }); address(c.id);
};
const close = c => { c.box.open = false; c.top.focus({ preventScroll: true }); if (c.top.getBoundingClientRect().top < 0) c.top.scrollIntoView({ block: "center", behavior: "instant" }); address(KINDS.includes(show) && show !== "all" ? show : ""); };
for (const c of cells) {
  c.top.addEventListener("click", e => { e.preventDefault(); c.box.open ? close(c) : open(c); });
  const b = document.createElement("button"); b.type = "button"; b.className = "shut"; b.textContent = "Close"; b.addEventListener("click", () => close(c)); c.panel.append(b);
}
addEventListener("keydown", e => {
  if (e.target.closest?.("input,select")) return; const now = cells.find(c => c.box.open);
  if (e.key === "Escape" && now) return close(now);
  // The arrows walk from cell to cell: up and down in a tactic, left and right to the one beside it.
  const by = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] }[e.key], c = by && cells.find(c => c.top === document.activeElement); if (!c || e.altKey || e.ctrlKey || e.metaKey) return;
  const cols = tacs.map(t => cells.filter(x => x.tac === t && x.top.checkVisibility())).filter(l => l.length), x = cols.findIndex(l => l.includes(c)), y = cols[x].indexOf(c), side = cols[x + by[0]], to = by[0] ? side?.[Math.min(y, side.length - 1)] : cols[x][y + by[1]];
  if (to) { to.top.focus({ preventScroll: true }); to.top.scrollIntoView({ block: "nearest", behavior: "instant" }); } e.preventDefault();
});

/* ── The address: /matrix/#T1110.001 opens that technique, #gaps is a filter, #yubikey shows what that control covers. The project pages link here like that. ── */
const arrive = scroll => {
  const id = hash(), c = find(id), tac = tacs.find(t => t.id === id);
  if (c) { draw("all", wide.matches ? first : c.tac.id); for (const o of cells) o.box.open = o === c; } else if (KINDS.includes(id) || id && control(id)) filter(id); else if (tac) draw("all", tac.id); else return;
  if (scroll) (c?.top || (tac && wide.matches ? tac.querySelector("h3") : at("matrix"))).scrollIntoView({ behavior: "instant" }); if (scroll && c) c.top.focus({ preventScroll: true });
};
addEventListener("hashchange", () => arrive(true));
// Back and a reload keep their own place. A new visit goes to the cell, and again when the letters have their final size, unless somebody scrolled.
const fresh = performance.getEntriesByType("navigation")[0]?.type === "navigate"; arrive(fresh);
if (fresh && hash()) { const y = scrollY; document.fonts.ready.then(() => { if (Math.abs(scrollY - y) < 2) arrive(true); }); }

at("sift").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; if (b.id) { filter(b.id); return address(b.id === "all" ? "" : b.id); }
  // Back and Next go through the tactics that have something to show, and around at the ends.
  const all = [...pick.options].filter(o => !o.disabled && o.value), i = all.findIndex(o => o.selected), by = +b.dataset.by; draw(show, all[(i < 0 && by < 0 ? all.length - 1 : i + by + all.length) % all.length].value);
});
pick.addEventListener("change", () => draw(show, pick.value));
at("controls").addEventListener("click", e => { const id = e.target.closest("button")?.dataset.c; if (id) { filter(id); address(id); top(); at("sift").querySelector("button").focus({ preventScroll: true }); } });
at("sift").hidden = false; $$("#controls button, #matrix .tip").forEach(e => { e.hidden = false; }); $$("#controls .cov").forEach(e => { e.hidden = true; });

/* ── The counts ──────────────────────────────────────────── */
let last, feed;   // last: the last good answer. When the feed goes away, its numbers stay and get old
const hours = time => { const h = Math.floor((Date.now() / 1000 - time) / 3600); return h < 2 ? "in the last 2 hours" : `${h} hours ago`; };
follow("/attacks.json", 60000, d => {
  const list = good(d?.generated) && d.techniques_24h?.seen; feed = !!d; if (list && typeof list === "object") last = { end: d.generated, list };
  if (!last) { $("#live").textContent = feed ? "The feed has no counts right now." : "No feed right now, so no counts."; return; }
  const old = late(last.end), when = old ? `in 24 hours, as of ${ago(last.end)}` : "in the last 24 hours"; seen = {};
  for (const c of cells) {
    const [many, time] = Array.isArray(last.list[c.id]) ? last.list[c.id] : [], counted = c.panel.querySelector("[data-feed]"), out = c.top.querySelector("i"); if (!counted) continue; if (good(many) && many > 0) seen[c.id] = many;
    const k = seen[c.id]; out.textContent = k ? n(k) : "none"; out.classList.toggle("zero", !k);
    const b = document.createElement("strong"); b.textContent = k ? n(k) : ""; counted.replaceChildren(b, k ? ` ${k === 1 ? "time" : "times"} ${when}${good(time) && !old ? `, last one ${hours(time)}` : ""}.` : old ? `Not ${when}.` : "Not in the last 24 hours.");
  }
  for (const t of tacs) { const mine = cells.filter(c => c.tac === t && c.panel.querySelector("[data-feed]")), all = mine.reduce((a, c) => a + (seen[c.id] || 0), 0); t.querySelector(".hd p").textContent = !mine.length ? "" : `${all ? n(all) : "none"} in 24 h`; }
  const many = Object.keys(seen).length, b = at("seen"); b.disabled = !many; b.querySelector("small").textContent = many;
  $("#live").textContent = `${n(many)} of them showed up ${when}. ${old || `Read ${ago(last.end)}.`}`; if (show === "seen") draw("seen", pick.value);
});

/* ── My own rules: the mark on a cell, and the line with the links in what opens ── */
follow("/detections.json", 600000, d => {
  const doc = clean(d); if (!doc) return;   // without the live copy, the saved one stays
  for (const c of cells) {
    const mine = doc.rules.filter(r => r.techniques.includes(c.id)), line = c.panel.querySelector(".mine"); c.top.querySelector("em").hidden = !mine.some(r => r.state === "passing"); line.hidden = !mine.length;
    line.replaceChildren("My rules for it: ", ...mine.flatMap((r, i) => { const a = document.createElement("a"); a.href = "/detections/#" + r.id; a.textContent = r.title; return [i ? ", " : "", a, ` (${short(r, doc.run)})`]; }), ".");
  }
});

/* ── Commands ────────────────────────────────────────────── */
const go = c => { if (c.li.hidden || c.tac.hasAttribute("data-off")) draw("all", wide.matches ? first : c.tac.id); open(c); c.top.scrollIntoView({ behavior: "instant" }); };
for (const c of cells) ksw.cmds[c.id.toLowerCase()] = () => go(c);
ksw.cmds.gaps = () => { filter("gaps"); address("gaps"); top(); say(`${$$("[data-is~=gaps]").length} I haven't tied yet. All of them have an alert. MITRE also lists a way to stop each one.`); };
