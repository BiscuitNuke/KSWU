// What the WannaCry page does without the 3D: one tool at a time. Nothing moves on by itself.
import { $, $$, ksw, picker, say, tell } from "./hub-ui.js";

const box = $("#switch .box"), img = $("#switch .box img"), phone = $("#switch .box source"), said = $$("#said>div"), names = said.map(d => d.dataset.tool);
const pick = picker("#pick", "tool", name => {
  ksw.tool = names.indexOf(name); for (const d of said) d.classList.toggle("mute", d.dataset.tool !== name);
  if (!box.classList.contains("live") && !img.src.includes(`-${name}.`)) { img.src = img.src.replace(/wannacry-\w+/, "wannacry-" + name); phone.srcset = img.src.replace(".webp", "-phone.webp"); }   // the 3D shows it already, so don't load a picture for nothing
  img.alt = ["The same padlock. Its first wheel is on the right sign.", "Two wheels of the padlock are right.", "Three wheels of the padlock are right.", "All four wheels are right, and the padlock is open. Its front is off, so you see the wheels, the catch and the spring."][ksw.tool];
  tell("tool");
});
ksw.tool = 0; ksw.next = () => pick(names[(ksw.tool + 1) % names.length]);
const to = name => { pick(name); $("#switch").scrollIntoView(); };
Object.assign(ksw.cmds, { tool: n => names.includes(n) ? to(n) : say(names.join("   ")), unlock: () => { to("x32dbg"); say("open."); } });
