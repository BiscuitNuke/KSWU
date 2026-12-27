// The jacks in the rack, and what is plugged in. Only numbers, so that a test can read them too and see that each lead has two ends.
// A front is 1024 wide and 94 high for each unit of height. Each jack is [x, y, up]: `up` has its latch on top, as in the upper row of two.
const row = (many, x, y, up) => Array.from({ length: many }, (_, i) => [x(i), y, up]);
const uni = i => 91.5 + i * 33 + (i >> 3) * 11, ex = i => 30 + i * 34.3 + Math.floor(i / 6) * 4.2;
export const JACKS = {
  2: [[904, 87]],
  4: [...row(4, i => 733.5 + i * 35.5, 20, 1), ...row(4, i => 733.5 + i * 35.5, 46), [918, 41]],
  6: [...row(24, uni, 30.5, 1), ...row(24, uni, 57.5)],
  7: row(24, i => 34.5 + i * 37 + Math.floor(i / 6) * 36, 53),
  9: row(24, i => 28 + i * 42.2, 45),
  10: [...row(24, ex, 32.5, 1), ...row(24, ex, 59.5)],
};
/** The cages for fiber. */
export const CAGES = { 4: [[966, 19], [966, 46]], 6: [[925, 30.5], [963, 30.5], [925, 57.5], [963, 57.5]], 10: [890, 920, 950, 980].map(x => [x, 57]) };
/** The slot of the cable manager: leads that go to the back of the rack leave through its brush. */
export const DUCT = { slot: 5, from: 30, to: 994, y: 50, top: 14, bottom: 74, deep: 0.035 };
// Each panel jack goes to the nearest free port, so the leads run straight down and none crosses another.
const near = (a, b, from, max) => { let last = from - 1; return JACKS[a].flatMap(([x], i) => { const all = JACKS[b].slice(from, from + 24).map(([u], k) => [Math.abs(u - x), from + k]).filter(q => q[1] > last), [d, k] = all.sort((p, q) => p[0] - q[0])[0] || [99]; if (d > max) return []; last = k; return [[i, k]]; }); };
const WHITE = "#eceae4", ORANGE = "#ff8a14", BLUE = "#2f6fe0", FIBER = "#ffd93a";
/** Each lead: from [slot, jack] down to [slot, jack], and its color. White is the house, blue goes up to the gateway, yellow is fiber. "c" is a cage, "duct" is the way to the back. */
export const LEADS = [
  [[2, 0], [4, 8], WHITE],
  ...[4, 5, 6, 7].map((i, k) => [[4, i], [6, 19 + k], BLUE]),
  [[4, "c1"], [6, "c1"], FIBER],
  ...[0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13, 14, 15].map(i => [[5, "duct" + i], [6, i], WHITE]),
  ...near(7, 6, 24, 34).filter(([i]) => i !== 11).map(([i, k]) => [[7, i], [6, k], WHITE]),
  ...near(9, 10, 0, 22).map(([i, k]) => [[9, i], [10, k], i === 9 ? ORANGE : WHITE]),
].map(([a, b, c]) => a[0] < b[0] ? [a, b, c] : [b, a, c]);
/** Where an end of a lead is on the front of its unit. */
export const end = ([slot, what]) => typeof what === "number" ? JACKS[slot][what] : what[0] === "c" ? CAGES[slot][+what[1]] : [JACKS[6][+what.slice(4)][0], DUCT.y];
