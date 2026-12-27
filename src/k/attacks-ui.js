// What /attacks/ does without the 3D: the live day, the countries, the five doors, the guesses, and the day played back in words.
// Attackers write some of these words. So each one goes in as text and never as HTML.
import { $, $$, data, ksw, tell, say, go } from "./ui.js";
import { clock, n, sum } from "./day.js";
import { ago, follow, late } from "./feed.js";
import { SHORT, busy, inside, kind, lands, parse, rest, strip, traps, week } from "./knock.js";

const put = (where, text) => { $(where).textContent = text; }, make = (name, text) => { const e = document.createElement(name); if (text !== undefined) e.textContent = text; return e; };
const drawn = (name, all) => { const e = document.createElementNS("http://www.w3.org/2000/svg", name); for (const k in all) e.setAttribute(k, all[k]); return e; };
const saved = { ...data.saved, delay: 0 }, TOP = 8, GUESSES = 6; let last = null, is = "saved", picked = "";

/* ── One line for each country. Pick one and the words are about it. The globe hears it too. ── */
const country = () => {
  const day = ksw.knock, l = lands(day, picked); ksw.land = l.cc; put("#f-h", l.title); put("#f-text", l.text); put("#f-note", l.note);
  for (const b of $$("#lands button")) b.ariaPressed = b.dataset.cc === l.cc; tell("land", picked);
};
ksw.pick = cc => { picked = cc === picked ? "" : cc; country(); };
/** The same buttons stay for the same countries, so the focus isn't lost when the feed comes in. */
const keep = (list, rows, id, fill) => { const old = new Map([...list.children].map(li => [li.firstElementChild.dataset?.[id], li])); list.replaceChildren(...rows.map(row => { let li = old.get(row[0]); if (!li) { li = make("li"); li.append(make("button")); li.firstChild.type = "button"; li.firstChild.dataset[id] = row[0]; } li.firstChild.replaceChildren(...fill(row)); return li; })); };
const list = day => {
  const most = day.countries[0]?.[2] || 1;
  keep($("#lands"), day.countries.slice(0, TOP), "cc", ([, name, k]) => { const bar = drawn("svg", { class: "n", viewBox: "0 0 100 10", preserveAspectRatio: "none", "aria-hidden": "true" }); bar.append(drawn("rect", { width: Math.max(0.6, k / most * 100).toFixed(1), height: 10 })); return [make("span", name), bar, make("b", n(k))]; });
  put("#f-more", rest(day.countries.length, TOP, "country", "countries"));
};
$("#lands").addEventListener("click", e => { const b = e.target.closest("button"); if (b) ksw.pick(b.dataset.cc); });

/* ── What they guess. The keyboard types the one that you pick. ── */
const guesses = day => {
  const all = day.passwords, some = all.slice(GUESSES).map(p => p[0]); keep($("#tries"), all.slice(0, GUESSES), "word", ([word, k]) => [make("span", word), make("b", `${n(k)} ${k === 1 ? "try" : "tries"}`)]);
  // No list means that nothing passed the rule of five sources, or that the feed didn't say.
  $("#g-more").replaceChildren(...!all.length ? ["The list is empty right now."] : some.length ? ["Also on the list: ", ...some.flatMap((w, i) => [i ? ", " : "", make("code", w)]), "."] : []);
};
$("#tries").addEventListener("click", e => { const b = e.target.closest("button"); if (b) tell("type", b.dataset.word); });

/* ── All of it, for the live day, an old one or the saved one ── */
// The feed has a sample of the hits, and not each one. So an old one says nothing about how long it was quiet.
const latest = () => { const e = is === "live" && ksw.knock.events.at(-1); return e ? `Last one in the sample: ${hit(e)}${ksw.knock.end - e.t < 3600 ? ", " + ago(e.t) : ""}.` : ""; }, hit = e => `${ksw.knock.countries.find(c => c[0] === e.cc)?.[1] || e.cc}, ${SHORT[e.k]}`;
const show = (day, now) => {
  is = now; ksw.knock = day; const old = is === "stale" && ago(day.end), facts = [day.attacks, day.sources, day.countries.length].map(x => x ? n(x) : "–"); $$("#top dd").forEach((e, i) => { e.textContent = facts[i]; });
  put("#top dt", `attacks in ${is === "live" ? "the last " : ""}24 hours`); put("#age", is === "live" ? `Country level, ${Math.round(day.delay / 60)} min late. Read ${ago(day.end)}.` : is === "stale" ? late(day.end) : `No feed right now. This is a day I saved, up to ${data.saved.date}.`);
  if (!ksw.playing) put("#say", latest()); list(day); country();
  put("#d-day", kind(day, is)); put("#traps", traps(day.pots)); for (const r of $$("#doors .row")) { const k = +r.dataset.k; r.querySelector("b").textContent = n(day.kinds[k]); r.querySelector("i").textContent = busy(day.hours, day.end, k); strip(day.hours, k).forEach((v, i) => r.querySelectorAll("rect")[i].setAttribute("fill-opacity", v)); }
  put("#g-week", week(is, old, data.saved.date)); guesses(day);
  const got = inside(day, is); put("#i-h", got.title); put("#i-text", got.text); $("#did").replaceChildren(...got.list.map(([id, what, k]) => { const li = make("li"); li.append(make("b", n(k)), make("span", what), make("small", `${id} ${data.names[id]}`)); return li; }));
  tell("knock");
};
// Until the feed answers, the page and the globe have the saved day.
ksw.knock = saved; list(saved); country(); guesses(saved);
follow("/attacks.json", 60000, d => { last = parse(d, data.saved.where) || last; if (!last) return show(saved, "saved"); show(last, late(last.end) ? "stale" : "live"); });

/* ── Play the day: 24 hours in 20 seconds. The words count along, and the globe draws the hits. ── */
const play = $("#play"), LONG = 20000; let start = 0, told = 0;
const stop = () => { ksw.playing = 0; play.textContent = "Play the day"; put("#say", latest()); tell("play"); };
const tick = now => {
  if (!ksw.playing) return; const part = Math.min(1, Math.max(0, now - start) / LONG), { hours, end, events } = ksw.knock, i = Math.min(23, Math.floor(part * 24)); ksw.at = end - 86400 * (1 - part);
  if (now - told > 160) { told = now; const e = events.findLast(e => e.t <= ksw.at), all = sum(hours.slice(0, i).flat()) + sum(hours[i]) * (part * 24 - i); put("#say", `${clock(end)[i]}. ${n(Math.round(all))} so far.${e && ksw.at - e.t < 2400 ? ` ${hit(e)}.` : ""}`); }
  part < 1 ? requestAnimationFrame(tick) : stop();
};
play.addEventListener("click", () => { if (ksw.playing) return stop(); ksw.playing = 1; start = performance.now(); told = 0; ksw.at = ksw.knock.end - 86400; play.textContent = "Stop"; tell("play"); requestAnimationFrame(tick); });

/* ── Commands that only this page can answer ── */
const to = (id, line) => () => { go(id); if (line) say(line); };
Object.assign(ksw.cmds, {
  attacks: () => { go("top"); say(`${n(ksw.knock.attacks)} attacks in 24 hours. ${$("#age").textContent}`); }, play: () => { go("top"); if (!ksw.playing) play.click(); }, doors: to("doors"), passwords: to("guess"),
  "1234": () => say("no."), admin: () => say("also no."), root: () => say("you wish."),
});
