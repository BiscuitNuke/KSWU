// The scenes on /kit/, for the tests: one object in a box with a still picture, and the row objects. Both run on the shared engine.
import { $, camera, corners, fit, grab, once, orbit, run, v3, world } from "./stage.js";
import { n2copy } from "./gear.js";
import { work } from "./objects.js";

const thing = once(() => {
  // The points that have to fit in the box are the outline of the object. Then the still picture, which is cut to the outline, has the same size.
  const s = world(true), cam = camera(28, 1, 40), hand = grab($("#top .box")), from = v3(0, 0, 0), look = v3(0, 0.55, 0), outline = [[-1.07, 0.025, -0.75, 1.07, 0.355, 0.75], [-1.02, 0.36, -1.17, 0.98, 0.87, 0.75], [-0.44, 0.86, -0.05, 0.44, 1.28, 0.3]].flatMap(b => corners(...b)); s.add(n2copy());
  return { s, cam, draw(now, r, R) { from.set(3, 2.9, 6.6); orbit(from, look, hand); fit(cam, from, look, outline, R, 0); } };
});
run([
  { id: "#top", scene: thing }, { id: "#work", scene: work },
]);
