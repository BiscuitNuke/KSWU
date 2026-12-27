// The page about now: the time in Rochester, the days that are left, and the plug that you can move from month to month.
import { $, $$, calm, data, doing, there } from "./ui.js";
import { left, old, over, port, start, today } from "./plan.js";

const put = (where, text) => { const e = typeof where === "string" ? $(where) : where; if (e.textContent !== text) e.textContent = text; }, { plan, first, updated } = data;
let now, at = 0, stops = [];

/* ── The track. It moves with one number, --at: the port that the plug is over. The stylesheet turns that into a move, so nothing on the page is measured again. ── */
const board = $(".board"), plug = $("#plug"), turn = $$(".turn"), span = () => $(".panel li").offsetWidth, keep = i => Math.min(11, Math.max(0, i));
const over12 = i => { board.style.setProperty("--at", i); const deg = i * span() / ($(".reel").clientWidth * 0.37) * 57.3; for (const g of turn) g.style.setProperty("--turn", deg.toFixed(1) + "deg"); };
const tell = () => {
  const text = port(first + at, plan, now); put("#port", text); plug.ariaValueNow = at + 1; plug.ariaValueText = text; const s = plan.findIndex(s => first + at >= s.from && first + at <= s.to);
  stops.forEach((b, i) => { b.ariaPressed = i === s; }); $$(".panel li").forEach((li, i) => { li.classList.toggle("on", i === at); li.classList.toggle("today", first + i === now.month); });
};
let seat; const plugIn = () => { clearTimeout(seat); seat = setTimeout(() => board.classList.remove("out"), calm ? 0 : 300); };
const go = i => { i = keep(i); if (i === at && !board.classList.contains("out")) return; at = i; board.classList.add("out"); over12(at); tell(); plugIn(); };

if (board) {
  now = today(); at = keep(start(plan, now) - first); board.classList.add("grab"); $(".tip").hidden = false; put("#plan-h", over(plan, now) ? "That was the plan." : "Here's the plan.");
  Object.entries({ role: "slider", tabindex: 0, "aria-label": "The plug. Each port is a month", "aria-valuemin": 1, "aria-valuemax": 12 }).forEach(([k, v]) => plug.setAttribute(k, v));
  stops = $$(".stops li").map((li, i) => { const b = document.createElement("button"); b.type = "button"; b.append(...li.childNodes); li.append(b); b.addEventListener("click", () => go(plan[i].from - first)); return b; });
  over12(at); tell(); requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add("ready")));   // the first move isn't a move
  // A pull moves the plug as far as the hand. A tap sends it to that port.
  let hold; const where = e => { const r = $(".panel li").getBoundingClientRect(); return (e.clientX - r.left) / r.width - 0.5; };
  board.addEventListener("pointerdown", e => { if (e.button) return; hold = { id: e.pointerId, x: e.clientX, from: at }; });
  addEventListener("pointermove", e => {
    if (e.pointerId !== hold?.id) return; const far = e.clientX - hold.x;
    if (!hold.on) { if (Math.abs(far) < 5) return; hold.on = true; board.setPointerCapture(hold.id); clearTimeout(seat); board.classList.add("out", "held"); }
    const i = keep(hold.from + far / span()); over12(i); if (Math.round(i) !== at) { at = Math.round(i); tell(); }
  });
  const drop = e => { if (e.pointerId !== hold?.id) return; const h = hold; hold = null; board.classList.remove("held"); if (h.on) { over12(at); plugIn(); } else if (e.type === "pointerup" && where(e) > -1) go(Math.round(where(e))); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  plug.addEventListener("keydown", e => { const to = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, PageDown: at - 3, PageUp: at + 3, Home: 0, End: 11 }[e.key]; if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault(); go(to); });
}

/* ── The time, and all that depends on the day. A page that stays open goes on to the next day by itself. ── */
let day; const tick = () => {
  put("#time", there({ hour: "numeric", minute: "2-digit" }).replace(/\s/g, "\u00a0")); put("#doing", `In Rochester. ${doing()}`); $("#hands").hidden = false;
  now = today(); if (now.day === day) return; day = now.day; $("#old").hidden = !old(updated, now); if (!board) return;
  plan.forEach((s, i) => put(stops[i].querySelector("i"), left(s, now))); put("#plan-h", over(plan, now) ? "That was the plan." : "Here's the plan."); tell();
};
tick(); setInterval(tick, 1000);
