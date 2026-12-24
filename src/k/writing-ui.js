// What the write-ups do: the mark in the contents, the line that shows how far you are, git log in the command bar, and tags once there are many posts.
import { $, $$, ksw, say, visit } from "./ui.js";
import { often, part } from "./walk.js";

/* ── The list ────────────────────────────────────────────── */
const rows = $$(".log > li"), MANY = 9;
for (const t of $$(".tip")) t.hidden = false;   // it is about the command bar, and that one needs this script
ksw.cmds.git = what => {
  if (!/^log\b/.test(what)) return say("git " + (what || "what") + ": this one only knows git log.");
  if (!rows.length) return visit("/writeups/");
  say(...rows.map(r => [r.querySelector(".when b")?.textContent, r.querySelector("h2").textContent].filter(Boolean).join(" ")));
};
// Nine rows are quicker to read than to filter. After that, one button for each tag that two posts share.
if (rows.length > MANY) {
  const tags = rows.map(r => r.dataset.tags.split(",")), count = Map.groupBy(tags.flat(), t => t), names = ["All", ...[...count.keys()].filter(t => count.get(t).length > 1).sort()], pick = document.createElement("div"); pick.className = "pick tags"; pick.role = "group"; pick.ariaLabel = "Show one tag";
  pick.append(...names.map((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.ariaPressed = !i; return b; }));
  pick.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; for (const x of pick.children) x.ariaPressed = x === b; rows.forEach((r, i) => { r.hidden = b !== pick.firstChild && !tags[i].includes(b.textContent); }); });
  $(".log").before(pick);
}

/* ── A post ──────────────────────────────────────────────── */
const line = $(".read"), text = $("article"), toc = $(".toc"), mark = $(".toc .mark"), links = $$(".toc a"), heads = links.map(a => document.getElementById(a.hash.slice(1)));
if (line) {
  // Wide windows have the contents beside the words, always open. On a phone it is a fold, and it starts closed.
  const beside = matchMedia("(min-width:1200px)"), lay = () => { if (toc) { toc.open = beside.matches; toc.firstElementChild.tabIndex = beside.matches ? -1 : 0; } };
  beside.addEventListener("change", lay); lay();
  // Places are measured when the page changes its size, and only read while it scrolls.
  let to, tops = [], now;
  const measure = () => { const y = scrollY; to = text.getBoundingClientRect().bottom + y; tops = heads.map(h => h.getBoundingClientRect().top + y); };
  const show = () => {
    line.style.transform = `scaleX(${part(0, to - innerHeight + $("#cli").offsetHeight, scrollY).toFixed(4)})`;
    // Close to the top of the window, or a click on a short part would mark the one after it.
    const at = tops.findLastIndex(t => t < scrollY + Math.min(140, innerHeight * 0.2)), a = links[at]; if (a === now) return; now = a;
    links.forEach(l => { l === a ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"); }); mark?.classList.toggle("on", !!a);
    if (a) { mark.style.transform = `translateY(${a.offsetTop + parseFloat(getComputedStyle(a).paddingTop) + 4}px)`; if (beside.matches && toc.scrollHeight > toc.clientHeight) toc.scrollTop = a.offsetTop - toc.clientHeight / 2; }
  };
  measure(); const ask = often(show); new ResizeObserver(() => { measure(); now = null; ask(); }).observe(document.body);   // the whole page, as the fold above the words pushes them down
}
