// The desk PC as numbers: each part that a tube can end on, and the two loops. desk.js draws from this and tests/pipes.mjs checks it.
// x and y are the ones of the drawing on the first ksw.dev, y goes down. Depth z is in units of 100, and the glass of the case is at 0.95.

export const TUBE = 0.056, FIT = 0.1, BEND = 0.16, FLOOR = 704;   // FIT is both the radius and the length of a fitting
export const X = x => (x - 580) / 100, Y = y => (395 - y) / 100;

/** `unit` is the thing that the part belongs to: coolant that goes into one side of it comes out of the other. */
export const solids = {
  roof: { unit: "roof radiator", box: [214, 116, 866, 140, -0.9, 0.42] },
  side: { unit: "side radiator", box: [876, 116, 946, 674, -0.9, 0.62] },
  cpu: { unit: "PC 1, CPU block", box: [290, 192, 410, 302, -0.8, 0.38] },
  card: { unit: "PC 1, GPU block", box: [244, 352, 600, 371, -0.8, -0.04] },
  clear: { unit: "PC 1, GPU block", box: [244, 374, 600, 412, -0.8, 0.02] },
  term: { unit: "PC 1, GPU block", box: [396, 388, 500, 428, 0.02, 0.62] },
  pc2: { unit: "PC 2, block", box: [244, 620, 364, 650, -0.25, 0.26] },
  flow1: { unit: "flow meter 1", box: [478, 442, 546, 510, 0.36, 0.62] },
  flow2: { unit: "flow meter 2", box: [456, 538, 524, 606, -0.19, 0.07] },
  capA: { unit: "reservoir A", drum: [676, -0.05, 0.46, 160, 190] }, pumpA: { unit: "reservoir A", drum: [676, -0.05, 0.5, 606, 650] },
  capB: { unit: "reservoir B", drum: [796, -0.05, 0.46, 160, 190] }, baseB: { unit: "reservoir B", drum: [796, -0.05, 0.44, 650, 686] },
  // Parts with no tube on them. The tubes have to stay out of these too.
  baseA: { drum: [676, -0.05, 0.44, 650, 686] }, pumpB: { drum: [796, -0.05, 0.5, 606, 650] }, glassA: { drum: [676, -0.05, 0.45, 190, 606] }, glassB: { drum: [796, -0.05, 0.45, 190, 606] },
  fans: { box: [214, 44, 946, 112, -0.9, 0.7] }, rear: { box: [214, 162, 258, 300, -0.9, -0.2] }, board1: { box: [276, 156, 606, 326, -0.95, -0.8] }, memory: { box: [500, 164, 555, 314, -0.8, -0.3] },
  drive: { box: [244, 436, 544, 456, -0.8, 0] }, board2: { box: [230, 608, 490, 698, -0.8, -0.25] }, memory2: { box: [440, 614, 463, 670, -0.25, -0.02] },
};

/** Each run goes the way the coolant does: from, to, then its corners as [x, y, z]. */
export const loops = {
  "PC 1": [
    ["baseB", "cpu", [796, 686, 0.26], [796, 732, 0.26], [574, 732, 0.26], [574, 176, 0.26], [248, 176, 0.26], [248, 284, 0.26], [290, 284, 0.26]],   // under the floor, up, across the top
    ["cpu", "card", [376, 302, -0.2], [376, 327, -0.2], [446, 327, -0.2], [446, 352, -0.2]],
    ["term", "flow1", [446, 428, 0.5], [446, 476, 0.5], [478, 476, 0.5]],
    ["flow1", "side", [546, 476, 0.5], [876, 476, 0.5]],
    ["side", "capB", [876, 175, 0], [841.7, 175, 0]],
  ],
  "PC 2": [
    ["pumpA", "flow2", [626, 628, -0.05], [600, 628, -0.05], [600, 572, -0.05], [524, 572, -0.05]],
    ["flow2", "pc2", [456, 572, -0.05], [338, 572, -0.05], [338, 620, -0.05]],
    ["pc2", "roof", [300, 650, 0.1], [300, 732, 0.1], [548, 732, 0.1], [548, 140, 0.1]],                  // under the floor, up to the radiator
    ["roof", "capA", [604, 140, -0.05], [604, 175, -0.05], [630, 175, -0.05]],
  ],
};
/** The holes in the floor: x, z and radius. The wide one takes the two runs that go up side by side. */
export const holes = [[561, 0.2, 0.33], [300, 0.1, 0.17], [796, 0.26, 0.17]];
