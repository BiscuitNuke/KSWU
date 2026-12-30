import { commit } from "../../lib/build";
import { VIEW, knot } from "../../src/k/knot.js";

export const dynamic = "force-static";

// The picture of the knot. It is made from the commit in each build, like the 3D one, so it can't be a file that somebody saved once.
const [ax, ay, az] = VIEW.turn, half = VIEW.far * Math.tan(VIEW.angle * Math.PI / 360), at = ([x, y, z]: number[]) => {
    // The order of three.js for a turn in x, y and z: z first.
    const x1 = x * Math.cos(az) - y * Math.sin(az), y1 = x * Math.sin(az) + y * Math.cos(az), x2 = x1 * Math.cos(ay) + z * Math.sin(ay), z2 = z * Math.cos(ay) - x1 * Math.sin(ay), y3 = y1 * Math.cos(ax) - z2 * Math.sin(ax), z3 = y1 * Math.sin(ax) + z2 * Math.cos(ax), k = VIEW.far / (VIEW.far - z3) / half * 800;
    return [Math.round(x2 * k), Math.round(-y3 * k)];
};
export function GET() {
    const lines = knot(commit, 180).map(line => { let last = [0, 0]; return "M" + line.map((p: number[], i: number) => { const q = at(p), d = [q[0] - last[0], q[1] - last[1]]; last = q; return `${i === 1 ? "l" : i ? " " : ""}${d[0]} ${d[1]}`; }).join("").replaceAll(" -", "-") + "z"; });
    return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-800 -800 1600 1600" width="800" height="800"><path d="${lines.join("")}" fill="none" stroke="#0b0705" stroke-opacity=".85" vector-effect="non-scaling-stroke"/></svg>`, { headers: { "content-type": "image/svg+xml" } });
}
