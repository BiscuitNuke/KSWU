// The list of projects: an object for each row. Home shows six of them, and this page has them all.
import { $$, poke, run } from "./stage.js";
import { shelve } from "./objects.js";
import { more } from "./objects-more.js";

for (const e of $$(".tip")) e.hidden = false;   // the pictures can't do it, so without the 3D nobody hears about it
addEventListener("ksw:sift", poke);             // the rows have moved, so the objects have to follow
run([
  { id: "#work", scene: shelve(more) },
]);
