// What the HamBot page does without the 3D: a sample day in # house. Each plug says its part, one after the other, or the one that you pick.
import { $, $$, calm, go, ksw, say, tell } from "./hub-ui.js";

const log = $("#log"), all = [...log.children], plugs = $$("#plugs li"), names = plugs.map(p => p.dataset.plug), then = $("#then"), typed = $("#typed"), told = $("#plugged"); let at = 0, wait;
// The names turn into buttons, and so do the two answers on the card that asks.
const button = b => { const n = document.createElement("button"); n.type = "button"; n.append(...b.childNodes); Object.assign(n.dataset, b.dataset); b.replaceWith(n); return n; };
const buttons = plugs.map(p => button(p.querySelector("b"))), of = n => all.filter(m => m.dataset.from === names[n]);
const ask = $(".ask"), answer = document.createElement("p"); answer.hidden = true; ask.after(answer); const answers = [...ask.children].map(button);
const fresh = () => { ask.hidden = false; answer.hidden = true; };
// What comes in moves the rest up, in one step. Only transforms, so nothing is measured twice.
const glide = (list, by) => { if (calm) return; for (const m of log.children) if (!m.hidden) { const mine = list.includes(m); m.animate({ transform: [`translateY(${mine ? 18 : by}px)`, "none"], opacity: mine ? [0, 1] : 1 }, { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" }); } };
const down = () => { const was = log.scrollTop; log.scrollTop = log.scrollHeight; return log.scrollTop - was; };
/** The day up to plug `n`. */
function to(n) {
  const news = n > at ? all.filter(m => m.hidden && names.indexOf(m.dataset.from) <= n) : []; if (n !== at) fresh(); at = n; for (const m of all) m.hidden = names.indexOf(m.dataset.from) > n;
  plugs.forEach((p, i) => { p.classList.toggle("now", i === n); p.classList.toggle("was", i < n); buttons[i].ariaPressed = i === n; }); told.replaceChildren(...[...plugs[n].querySelectorAll("code,p")].flatMap(e => [e.tagName === "P" ? e.textContent : e.cloneNode(true), " "]));
  const first = of((n + 1) % names.length)[0], mine = n + 1 < names.length && !first.querySelector("img"); typed.textContent = mine ? first.querySelector(".said p").textContent : ""; then.textContent = n + 1 === names.length ? "Start over" : mine ? "Send" : "And then?";
  glide(news, down()); if (n && n < at) log.scrollTop = log.scrollHeight;
}
// First the lead lights up and the message runs through it, then the channel has it.
const run = n => { clearTimeout(wait); const cable = plugs[n].querySelector(".cable"), dot = cable.firstElementChild; if (calm || n <= at || !cable.offsetWidth) return to(n); dot.animate({ transform: ["translateX(0)", `translateX(${cable.offsetWidth - dot.offsetWidth}px)`], opacity: [1, 1] }, { duration: 240, easing: "ease-in" }); wait = setTimeout(to, 200, n); };
buttons.forEach((b, i) => { b.addEventListener("click", () => run(i)); b.addEventListener("keydown", e => { const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!by) return; e.preventDefault(); const n = (i + by + buttons.length) % buttons.length; buttons[n].focus(); run(n); }); });
then.addEventListener("click", () => run((at + 1) % names.length));
for (const b of answers) b.addEventListener("click", () => { answer.textContent = ask.dataset[b.dataset.ask]; answer.hidden = false; ask.hidden = true; answer.tabIndex = -1; answer.focus({ preventScroll: true }); down(); });
log.tabIndex = 0; log.ariaLabel = "The channel, a sample day"; log.ariaLive = "polite"; $("#send").hidden = told.hidden = false; $(".day").classList.add("on"); at = -1; to(0);

const pet = () => { go("top"); say("Clover runs the place."); tell("pet"); };
Object.assign(ksw.cmds, { clover: pet, pet, house: () => { go("house"); say("sample day."); } });
