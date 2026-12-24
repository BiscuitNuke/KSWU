// What the Raskal AI page does without the 3D: a job goes to one of four models, and the last one has to wait for a yes.
import { $, $$, ksw, picker, say, tell } from "./hub-ui.js";

// What each of the four does with a job: the look, then the word for it.
const TRIED = ["tried", "Still unsure"], STATE = { easy: [["on", "Took it"]], real: [, ["on", "Took it"]], stuck: [, TRIED, TRIED, ["asks", "Waits for me"]], yes: [, TRIED, TRIED, ["on", "Gets one question"]], no: [, TRIED, TRIED, ["no", "Gets nothing"]] };
const box = $("#job .box"), img = $("#job .box img"), steps = $$("#steps li"), said = $$("#said>div"), ask = $("#ask"), ends = $$("#said dl>div"), words = steps.map(s => s.lastElementChild.textContent);
const mark = name => steps.forEach((s, i) => { const [is = "", word = words[i]] = STATE[name]?.[i] ?? []; s.dataset.is = is; s.lastElementChild.textContent = word; });
const end = name => { ask.classList.toggle("mute", !!name); for (const e of ends) e.classList.toggle("mute", e.dataset.say !== name); };
const show = name => { for (const d of said) d.classList.toggle("mute", d.dataset.job !== name); mark(name); end(); };
// It is shut down until it gets a job. The local models always go first, so it also runs for the job that gets stuck.
ksw.on = false; ask.hidden = false; show("none");
const pick = picker("#pick", "job", name => {
  show(name); ksw.on = true; ksw.job = name; if (!box.classList.contains("live")) img.src = img.src.replace("-asleep", "-on");
  tell("power", true); tell("job", name);
});
ask.addEventListener("click", e => { const name = e.target.dataset.say; if (!name) return; mark(name); end(name); $("#pick [data-job=stuck]").focus({ preventScroll: true }); tell("job", name); });
Object.assign(ksw.cmds, { job: n => { if (!said.some(d => d.dataset.job === n && n !== "none")) return say("job easy   job real   job stuck"); pick(n); $("#job").scrollIntoView(); } });
