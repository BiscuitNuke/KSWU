// The knot that is tied from a commit hash: three rings of 22 threads. The picture and the 3D both use it, so they show the same knot.
/** Each thread is a closed line of [x, y, z] points. */
export function knot(sha, steps = 240) {
  const d = [...(sha + sha)].map(c => parseInt(c, 16)), out = [];
  [[1.75, 0.34], [1.15, 0.42], [0.62, 0.26]].forEach(([R, amp], n) => {
    const p = 5 + d[n] % 8, q = 9 + d[n + 3] % 11;
    for (let k = 0; k < 22; k++) out.push(Array.from({ length: steps }, (_, i) => { const a = i / steps * Math.PI * 2, r = R + amp * Math.sin(p * a + k * 0.285) + amp * 0.35 * Math.sin(q * a - k * 0.2); return [r * Math.cos(a), r * Math.sin(a), amp * 1.5 * Math.cos(p * a + k * 0.285)]; }));
  });
  return out;
}
/** The first view of it: how it is turned, how far away the eye is, and how much the eye sees up and down, in degrees. */
export const VIEW = { turn: [-0.1, 0.4, 1.2], far: 7.3, angle: 36 };
