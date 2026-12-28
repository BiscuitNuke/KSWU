// What every page needs, with or without the 3D: the prompt, the Menu, the clock and the copy buttons.
// It also decides whether this machine gets the 3D at all.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const data = JSON.parse($("#data")?.textContent || "{}"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
root.dataset.js = "1";
// One hundredth of the window's height. A phone keeps it until it is turned, whatever its address bar does. See scripts/assets.mjs.
const touch = matchMedia("(pointer:coarse)").matches;
if (touch) { let w; const hold = () => { if (w !== (w = root.clientWidth)) root.style.setProperty("--s", innerHeight / 100 + "px"); }; hold(); addEventListener("resize", hold); }
const ksw = window.ksw = { cmds: {} }, tell = (type, value) => dispatchEvent(new CustomEvent("ksw:" + type, { detail: value }));

/* ── 3D: only after the page can be read, and only with a graphics chip ── */
const scene = $("#world")?.dataset.scene;
const quick = scene && (() => {
  try {
    const g = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });   // without one, the next line throws
    const chip = g.getExtension("WEBGL_debug_renderer_info") ? g.getParameter(37446) : ""; g.getExtension("WEBGL_lose_context")?.loseContext();   // 37446 is UNMASKED_RENDERER_WEBGL
    return !/swiftshader|llvmpipe|software|basic render/i.test(chip);   // drawn by the processor, so the still pictures are the better page
  } catch {}
})();
let asked = false;
const world = () => { if (asked || !scene) return; asked = true; Promise.allSettled(["900 italic 40px Display", "600 40px Txt", "400 20px Mono"].map(f => document.fonts.load(f))).then(() => import(new URL(`${scene}.js`, import.meta.url).href)).catch(e => { asked = false; console.error("The 3D did not start.", e); if (!wanted) say("the 3D can't run here. the pictures stay."); }); };
const wanted = quick && !navigator.connection?.saveData; ksw.wanted = wanted && !calm;
if (wanted) { root.dataset.soon = ""; const go = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(world, { timeout: 2500 }); document.readyState === "complete" ? go() : addEventListener("load", go); }

/* ── What time it is where I am, and what I'm probably doing ── */
const there = o => new Date().toLocaleString("en-US", { timeZone: "America/New_York", ...o }), hourThere = () => +there({ hour: "numeric", hourCycle: "h23" });
const night = () => (hourThere() + 1) % 24 < 8;   // from 11 PM to 7 AM
const doing = () => { const h = hourThere(), off = /^S/.test(there({ weekday: "short" })); return h < 7 || (off && h < 9) ? "Asleep. Probably." : h < 9 ? "Coffee, then class. Probably." : h < 17 && !off ? "Class or NetComm, probably." : h < 23 ? "In the lab, probably." : "Should be asleep."; };
const clock = $("#clock");
if (clock) { const tick = () => { clock.textContent = `It's ${there({ hour: "numeric", minute: "2-digit" })} in Rochester. ${doing()}`; }; tick(); clock.hidden = false; setInterval(tick, 20000); }

/* ── The prompt ──────────────────────────────────────────── */
const form = $("#cli"), input = $("#cmd"), box = $("#cliout"), menu = $("#menu"), past = []; let at = 0, hush;
const visit = href => { const a = document.createElement("a"); a.href = href; if (a.origin !== location.origin) { a.target = "_blank"; a.rel = "noopener"; } a.click(); };
// Go to a part of this page. If this page doesn't have it, Home does.
const go = id => { const e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); else visit("/#" + id); return !!e; };
const shut = () => { box.hidden = true; };
const say = (...lines) => { clearTimeout(hush); box.replaceChildren(...lines.map(l => { const p = document.createElement("p"); p.textContent = l; return p; })); box.hidden = !lines.length; if (lines.length === 1) hush = setTimeout(shut, 9000); };

/* ── The Menu. The page brings the list and the browser opens it. This folds it on a phone and searches it. ── */
const site = $("#site"), list = $(".list"), roomy = matchMedia("(min-width:900px)"), folds = $$("#site details"), entries = $$("#site li"), up = () => site.matches(":popover-open:not([data-shut])");
const fold = () => folds.forEach(d => { d.open = roomy.matches; d.firstElementChild.tabIndex = -roomy.matches; });
const search = q => {
  q = q.trim().toLowerCase(); site.toggleAttribute("data-find", !!q); for (const e of entries) e.hidden = !!q && (e.classList.contains("whole") || !e.textContent.toLowerCase().includes(q));
  for (const d of folds) { d.hidden = !!q && !d.querySelector("li:not([hidden])"); if (q) d.open = true; } if (!q) fold();
  const n = entries.filter(e => !e.hidden).length; $("#found").textContent = q ? (n ? `${n} found` : "No page. Enter runs it.") : "";
};
/** The page with this name or address. */
const named = (list, n) => list.find(a => a.textContent.toLowerCase().startsWith(n) || a.href.includes(`/${n}/`));
const seen = () => $$("#site a").filter(a => a.checkVisibility());
const face = on => { menu.textContent = on ? "Close" : "Menu"; input.placeholder = on ? "find page" : "type help"; input.value = ""; shut(); };
// The list is only put back in order when the Menu opens. Doing it on the way out would fold the groups while you still see them.
let turn = 0;
const enter = () => {
  turn++; const back = site.matches(":popover-open"); delete site.dataset.shut; face(true); if (!back || site.hasAttribute("data-find")) search(""); if (back) return;
  root.toggleAttribute("data-bar", innerWidth > root.clientWidth); site.showPopover(); list.scrollTop = 0;
};
// The edge goes down first, over a page that stands still. Only then does the browser take the sheet away, unlock the page and draw the 3D again.
const leave = () => {
  if (!up()) return; const mine = ++turn, moves = (site.dataset.shut = "", face(false), site.getAnimations({ subtree: true })), gone = () => { if (mine === turn) site.hidePopover(); };
  moves.length ? Promise.allSettled(moves.map(m => m.finished)).then(gone) : gone();
};
site.addEventListener("beforetoggle", e => { ksw.covered = e.newState === "open"; });   // the 3D waits behind the sheet
$$("[popovertarget=site]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); if (up()) { leave(); menu.focus({ focusVisible: false }); } else { enter(); if (!touch) input.focus(); } }));   // on a phone the focus would throw the keyboard up over the list
// Opening a group folds the last one. Work out where the list has to end up so the group you tapped is in view, then scroll there in step with the fold.
// Everything moves by the same share in each frame, so nothing goes back and forth. A finger or a wheel takes over at once.
let follow = 0; const letGo = () => cancelAnimationFrame(follow), inside = d => d.lastElementChild.offsetHeight;
const keep = (d, last) => {
  letGo(); const from = list.scrollTop, y0 = d.offsetTop, tall0 = list.scrollHeight, view = list.clientHeight, end = performance.now() + 700; let to, more;
  const step = now => {
    if (to === undefined) { more = inside(d); const less = last ? inside(last) : 0, y = y0 - (last && folds.indexOf(last) < folds.indexOf(d) ? less : 0), foot = y + d.firstElementChild.offsetHeight + more + 3; to = Math.max(0, Math.min(y, Math.max(from, foot - view), tall0 - less + more - view)); }
    const share = Math.min(1, Math.max(0, (d.offsetHeight - d.firstElementChild.offsetHeight - 3) / more)); list.scrollTop = from + (to - from) * share;
    if (share < .999 && d.open && up() && now < end) follow = requestAnimationFrame(step);
  }; follow = requestAnimationFrame(step);
};
folds.forEach(d => d.firstElementChild.addEventListener("click", () => { if (roomy.matches || d.open) return letGo(); const last = folds.find(x => x !== d && x.open); if (last) last.open = false; keep(d, last); }));
site.addEventListener("touchstart", letGo, { passive: true });
site.addEventListener("wheel", e => { letGo(); if (list.scrollHeight <= list.clientHeight) e.preventDefault(); }, { passive: false });   // or the page scrolls behind the sheet
roomy.addEventListener("change", fold); fold();
input.addEventListener("input", () => { if (up()) search(input.value); });
// A link to a part of this page: go there and draw it behind the sheet, then drop the edge.
site.addEventListener("click", e => { const a = e.target.closest("a"); if (!a) return; if (calm || !a.hash) return leave(); ksw.covered = false; requestAnimationFrame(() => requestAnimationFrame(() => { if (up()) { ksw.covered = true; leave(); } })); });
if (scene) $(".here ul").append(...(() => { const li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"); a.href = "#"; b.textContent = "Turn on the 3D"; a.append(b); li.append(a); a.addEventListener("click", e => { e.preventDefault(); if (asked) return say("it's already on."); world(); say("Loading the 3D. It might run slow here."); }); return wanted ? [] : [li]; })());
entries.push(...$$(".here li").filter(e => !entries.includes(e)));
const boot = () => {
  if (calm) return say("booted. (you asked for less motion, so no show)");
  const d = document.createElement("div"), p = document.createElement("pre"); d.className = "boot"; d.append(p); document.body.append(d);
  ["ksw.OS 26.12 // secure boot", "handshake ........ ok", "locating visitor .. you, probably", "profile loaded ... K. WITTSTRUCK", "access granted"].forEach((l, i) => setTimeout(() => { p.textContent += "> " + l + "\n"; }, 100 + i * 170));
  setTimeout(() => d.classList.add("out"), 1300); setTimeout(() => d.remove(), 1700);
};
addEventListener("ksw:boot", boot);
const jump = (id, line) => () => { if (go(id) && line) say(line); };
const cmds = {
  help: () => say("break   attacks   rules   own <zone>   verify   ls   open <page>   n2   mat   clover   desk   jobs   card   resume   whoami   secrets   boot   clear", "zones: honeypot, internet, servers."),
  break: jump("n1", "taking N1 apart."), fix: jump("top", "all back in."), home: () => $("#n1") ? go("top") : visit("/"),
  attacks: () => visit("/attacks/"), rules: () => visit("/detections/"), n2: jump("n2"), verify: jump("proof"), jobs: jump("jobs"), card: jump("contact"), mat: jump("n2"), clover: jump("work", "Clover runs the place."), desk: jump("me", "two PCs, two loops, one card."), "8": jump("me"), own: jump("zones"),
  ls: () => say($$(".there a[href^='/projects/']").map(a => a.pathname.split("/")[2]).filter(Boolean).join("   ")), whoami: () => say("K. WITTSTRUCK, K2KSW. network tech, RIT NetComm. cybersecurity BS/MS.", "threat: friendly · low"), resume: () => { visit("/resume/"); say("opening it."); }, contact: () => visit("/contact/"), boot, clear: shut,
  secrets: () => say("seven things under N2, a cat, paws, an eight of clubs."),
  "3d": () => { if (!scene) return say("no 3D on this page."); world(); say("loading."); },
  open: n => { const a = n && named($$("#site a"), n); if (!a) return say("no page called that. try the Menu."); a.click(); say("opening " + n + "."); }, sudo: () => say("nice try. it's a YubiKey."), exit: () => say("there's no exit. there's a back button."),
};
form.addEventListener("submit", e => { e.preventDefault(); const t = input.value.trim().toLowerCase(); if (up()) { if (!t) return; const hit = named(seen(), t) || seen()[0]; if (hit) return hit.click(); leave(); } past.push(t); at = past.length; input.value = ""; const [c, ...a] = t.split(/\s+/); if (!c) return; shut(); const rest = a.join(" "); if (Object.hasOwn(ksw.cmds, c)) ksw.cmds[c](rest); else if (Object.hasOwn(cmds, c)) cmds[c](rest); else say(c + ": not found. try: help"); });
input.addEventListener("keydown", e => { if (up()) { if (e.key === "ArrowDown") { seen()[0]?.focus(); e.preventDefault(); } return; } if (e.key === "ArrowUp" && at > 0) { input.value = past[--at]; e.preventDefault(); } else if (e.key === "ArrowDown") { at = Math.min(past.length, at + 1); input.value = past[at] || ""; } });
site.addEventListener("keydown", e => { const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!step || !document.activeElement.matches("#site a")) return; const all = [input, ...seen()]; all[all.indexOf(document.activeElement) + step]?.focus(); e.preventDefault(); });
// Escape closes the top thing only. The scenes listen for it too, so it stops here if it was used here.
addEventListener("keydown", e => {
  if (e.key === "Escape") { if (up()) { leave(); menu.focus(); e.stopImmediatePropagation(); } else if (!box.hidden) { shut(); e.stopImmediatePropagation(); } }
  else if (e.key === "/" && !up() && !e.target.closest("input,textarea")) { enter(); input.focus(); e.preventDefault(); }
});

/* ── Copy buttons ────────────────────────────────────────── */
$$(".cp").forEach(b => { const name = b.textContent; let back; b.addEventListener("click", () => navigator.clipboard.writeText(b.dataset.copy ?? b.previousElementSibling.textContent).then(() => { b.textContent = "Copied"; }, () => { b.textContent = "Select it"; }).then(() => { clearTimeout(back); back = setTimeout(() => { b.textContent = name; }, 2000); })); });

export { $, $$, root, data, calm, ksw, tell, say, go, visit, world, there, night, doing };
