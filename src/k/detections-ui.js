// The detection rules: the live copy in place of the saved one, the filter, and one card open at a time. The browser itself can open a card.
import { $, $$, data } from "./ui.js";
import { ago, follow } from "./feed.js";
import { LEVEL, SOURCE, STATE, clean, date, facts, hits, stale, tested, where } from "./detect.js";

const at = id => document.getElementById(id), list = at("list"), level = at("level"), picks = $$(".pick button"), put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const hash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };
const address = id => history.replaceState(history.state, "", id ? "#" + id : location.pathname);

/* ── Which rules show ────────────────────────────────────── */
let from = "all";
const draw = () => {
  const all = [...list.children]; let shown = 0;
  for (const li of all) { li.hidden = from !== "all" && li.dataset.source !== from || !!level.value && li.dataset.level !== level.value; if (li.hidden) li.firstElementChild.open = false; else shown++; }
  for (const b of picks) { const k = all.filter(li => b.id === "all" || li.dataset.source === b.id).length; b.ariaPressed = b.id === from; b.disabled = !k; put(b.querySelector("small"), String(k)); }
  for (const o of level.options) o.disabled = !!o.value && !all.some(li => li.dataset.level === o.value);
  put(at("shown"), shown === all.length ? "" : shown ? `Showing ${shown} of ${all.length}.` : "No rule fits both. Try another level.");
};
picks.forEach(b => b.addEventListener("click", () => { from = b.id; address(from === "all" ? "" : from); draw(); })); level.addEventListener("change", draw);

/* ── Open and close ──────────────────────────────────────── */
/** Opening one closes the last one, and the one that you tapped stays where it is. */
list.addEventListener("click", e => {
  const top = e.target.closest("summary"); if (!top) return; e.preventDefault(); const box = top.parentElement, open = !box.open, was = top.getBoundingClientRect().top;
  for (const o of list.querySelectorAll("[open]")) o.open = false; box.open = open; scrollBy({ top: top.getBoundingClientRect().top - was, behavior: "instant" }); address(open ? top.id : from === "all" ? "" : from);
});
addEventListener("keydown", e => { const box = e.key === "Escape" && $("#list [open]"); if (box) { box.open = false; box.firstElementChild.focus({ preventScroll: true }); box.firstElementChild.scrollIntoView({ block: "nearest", behavior: "instant" }); address(from === "all" ? "" : from); } });
/** /detections/#gateway is a filter, and the ID of a rule opens it. The matrix links here like that. */
const arrive = scroll => {
  const id = hash(), top = at(id), rule = top?.matches("#list summary");
  if (rule) { from = "all"; level.value = ""; for (const o of list.querySelectorAll("[open]")) o.open = false; top.parentElement.open = true; } else if (Object.hasOwn(SOURCE, id)) from = id; else return false;
  draw(); if (scroll) (rule ? top : at("rules")).scrollIntoView({ behavior: "instant" }); if (scroll && rule) top.focus({ preventScroll: true }); return true;
};
addEventListener("hashchange", () => arrive(true));
const fresh = performance.getEntriesByType("navigation")[0]?.type === "navigate"; let found = arrive(fresh);
if (fresh && found) { const y = scrollY; document.fonts.ready.then(() => { if (Math.abs(scrollY - y) < 2) arrive(true); }); }
at("sift").hidden = false; draw();

/* ── The live copy ───────────────────────────────────────── */
const link = t => { const a = document.createElement("a"), name = Object.hasOwn(data.names, t) && data.names[t]; a.href = name ? "/matrix/#" + t : `https://attack.mitre.org/techniques/${t.replace(".", "/")}/`; a.textContent = `${t} ${name || "on attack.mitre.org"}`; if (!name) { a.target = "_blank"; a.rel = "noopener"; } return a; };
const fill = (li, r, { run, made }) => {
  const part = f => li.querySelector(`[data-f=${f}]`), maybe = (f, t) => { put(part(f), t || ""); part(f).parentElement.hidden = !t; };
  Object.assign(li.dataset, { source: r.source, level: r.level, state: r.state }); li.querySelector("summary").id = r.id;
  for (const [f, t] of [["level", LEVEL[r.level]], ["title", r.title], ["ids", r.techniques.join(" ")], ["source", SOURCE[r.source]], ["state", STATE[r.state]], ["what", r.what], ["blind", r.blind ?? "I keep this one to myself."], ["tested", tested(r, run)], ["logic", r.logic ?? "I left this one out, as the check on my feed found something internal in it."]]) put(part(f), t);
  maybe("sample", r.sample); maybe("hits", hits(r, made));
  const links = part("links"), want = r.techniques.map(link); if (links.textContent !== want.map(a => a.textContent).join("")) links.replaceChildren(...want); links.parentElement.hidden = !want.length;
};
const old = doc => { const is = stale(doc, Date.now() / 1000), e = at("stale"); put(e, is ? `Stale. The last test run was ${ago(doc.run.t)}, so I can't promise that these still work.` : ""); e.hidden = !is; };
let live;   // the last good answer. When the feed goes away, it stays and gets old
follow("/detections.json", 600000, d => {
  const doc = clean(d); if (doc) live = doc;
  if (!live) { put(at("run"), `No feed right now. This is the copy from ${date(data.saved.generated, true)}. ${where({ run: data.saved.last_run })}`); return old({ run: data.saved.last_run }); }
  old(live); if (!doc) return;
  facts(doc).forEach(([value, label], i) => { const [dt, dd] = at("facts").children[i].children; put(dt, label); put(dd, value); }); put(at("run"), where(doc));
  for (const li of [...list.children]) if (!doc.rules.some(r => r.id === li.querySelector("summary").id)) li.remove();
  // A card moves only if its place changed, as a move takes the focus away from it.
  doc.rules.forEach((r, i) => { const li = at(r.id)?.closest("#list>li") || at("blank").content.firstElementChild.cloneNode(true); fill(li, r, doc); if (list.children[i] !== li) list.insertBefore(li, list.children[i] || null); });
  if (from !== "all" && !doc.rules.some(r => r.source === from)) from = "all"; draw(); if (!found && fresh) found = arrive(true);   // a link to a rule that the saved copy doesn't have
});
