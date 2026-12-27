// The globe in numbers: where each dot of land is, how a line to Rochester bends, and the first view of it. The picture and the 3D both use it, so they show the same globe.
// No browser things in here.
const rad = Math.PI / 180, clamp = x => Math.min(1, Math.max(0, x));
/** A place on a ball with a radius of 1. The middle of the map looks at you, and north is up. */
const on = (lat, lon) => [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)];
/** Rochester, city level. */
const HOME = [43.16, -77.61];
/** The first view, with both sides of the Atlantic. `at` is what is in the middle, `far` is how far away the eye is, `angle` is how much it sees up and down. */
const VIEW = { at: [26, -46], far: 5, angle: 30, up: 0.02 };
/** The land: one dot for each 1.5 degrees, fewer to the poles, so that they stay even. @returns {number[][]} */
function spots(land) {
  const all = []; for (let r = 0; r < land.h; r++) { const lat = land.top - (r + 0.5) * (land.top - land.bottom) / land.h, many = Math.round(land.w * Math.cos(lat * rad)); for (let k = 0; k < many; k++) { const c = Math.floor((k + 0.5) / many * land.w); if (parseInt(land.rows[r][c >> 2], 16) >> (3 - (c & 3)) & 1) all.push(on(lat, -180 + (k + 0.5) / many * 360)); } }
  return all;
}
/** The jar from the side: how wide it is at each height. Then the honey on top. */
const JAR = [[0, -0.4], [0.27, -0.4], [0.4, -0.2], [0.42, 0.02], [0.33, 0.22], [0.24, 0.27], [0.29, 0.36], [0.24, 0.36], [0.2, 0.3], [0, 0.3]], HONEY = [[0, 0.33], [0.29, 0.33], [0.32, 0.35], [0.3, 0.375], [0, 0.4]], SIZE = 0.125;
/** The countries that have a place, with how strong their line is. The one with the most is the strongest.
 *  @returns {{ cc: string, name: string, many: number, share: number, k: number }[]} */
const drawn = ({ countries, where }, most = 80) => { const top = Math.max(1, ...countries.map(c => c[2])); return countries.filter(c => where[c[0]]).slice(0, most).map(([cc, name, many]) => ({ cc, name, many, share: many / top, k: 0.2 + 0.75 * (Math.log(many + 1) / Math.log(top + 1)) ** 3 })); };
/** How high a line is over the ground, `u` of the way along it. `o` is the angle between its two ends. BOW is the same in the language of the graphics chip. */
const high = (u, o) => 1.005 + (0.03 + 0.06 * o) * Math.sin(Math.PI * u) + 0.045 * (t => t * t * (3 - 2 * t))(clamp((u - 0.9) / 0.1)), BOW = "1.005+(.03+.06*o)*sin(3.14159*u)+.045*smoothstep(.9,1.,u)";
export { HOME, HONEY, BOW, JAR, SIZE, VIEW, drawn, high, on, spots };
