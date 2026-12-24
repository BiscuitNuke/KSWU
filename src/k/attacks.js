// The scenes on /attacks/: the globe, what stands behind each of the five doors, and the keyboard. ui.js loads it when the device can draw it.
import { $, $$, run } from "./stage.js";
import { doors } from "./doors.js";
import { globe } from "./globe.js";
import { keys } from "./keys.js";

const data = JSON.parse(document.getElementById("data").textContent), world = globe(data.land);
for (const e of $$(".tip")) e.hidden = false;   // the pictures can't do any of it, so without the 3D nobody hears about it
$("#top .acts").hidden = false;
run([{ id: "#globe", scene: () => world, tag: "where" }, { id: "#doors", scene: doors }, { id: "#guess", scene: keys }]);
