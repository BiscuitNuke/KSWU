import { savedKnock } from "../../lib/knock";
import { WORLD } from "../../lib/world-dots";
import { HOME, HONEY, JAR, SIZE, VIEW, drawn, high, on, spots } from "../../src/k/earth.js";

export const dynamic = "force-static";

// The picture of the globe, for everybody who doesn't get the 3D. It has the lines of the saved day. As a drawing it is sharp at each size, and a photo of so many dots would be four times as heavy.
type V = number[];
const rad = Math.PI / 180, S = 500, [ay, ax] = [-VIEW.at[1] * rad, VIEW.at[0] * rad], half = Math.tan(VIEW.angle * rad / 2);
const turn = ([x, y, z]: V): V => { const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = z * Math.cos(ay) - x * Math.sin(ay); return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)]; };
const flat = ([x, y, z]: V): V => [x / (VIEW.far - z) / half * S, -(y / (VIEW.far - z) - VIEW.up / VIEW.far) / half * S], dot = (a: V, b: V) => a.reduce((n, v, i) => n + v * b[i], 0), size = (p: V) => Math.hypot(...p);
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, r = (n: number) => +n.toFixed(1), EDGE = r(S / Math.sqrt(VIEW.far ** 2 - 1) / half);
/** Is a point in front of the ball, or beside it? */
const seen = (p: V) => { const eye = [0, 0, VIEW.far], d = p.map((v, i) => v - eye[i]), l = size(d), along = -dot(eye, d) / l; return along > l || Math.sqrt(Math.max(0, VIEW.far ** 2 - along ** 2)) > 0.992 || along - Math.sqrt(0.992 ** 2 - (VIEW.far ** 2 - along ** 2)) > l - 0.001; };
/** Points as one path. Each point after the first one is written as the way from the last one, which is shorter. */
const path = (all: V[], join: string) => { let last = [0, 0]; return all.map((p, i) => { const q = p.map(r), d = [r(q[0] - last[0]), r(q[1] - last[1])]; last = q; return `${i ? join : "M"}${i ? d.join(" ") : q.join(" ")}`; }).join("").replaceAll(" -", "-"); };

function land() {
    const groups = new Map<number, V[]>();
    for (const p of spots(WORLD).map(turn)) { const to = [-p[0], -p[1], VIEW.far - p[2]], f = Math.round(step(-0.02, 0.3, dot(p, to) / size(to)) * 5) / 5; if (dot(p, to) <= 0) continue; if (!groups.has(f)) groups.set(f, []); groups.get(f)!.push(flat(p)); }
    // A dot is a line with no length and round ends.
    return [...groups].map(([f, all]) => { let last = [0, 0]; const d = all.map(p => { const q = p.map(Math.round), s = `m${q[0] - last[0]} ${q[1] - last[1]}h0`; last = q; return s; }).join("").replaceAll(" -", "-"); return `<path d="M0 0${d}" stroke="#f2850d" stroke-width="${r(0.0165 / 1.0 / (VIEW.far - 0.6) * 1.866 * S * (0.5 + 0.5 * f))}" stroke-opacity="${r(0.3 + 0.7 * f)}"/>`; }).join("");
}
function lines() {
    const home = on(HOME[0], HOME[1]); return drawn(savedKnock).map(({ cc, k }) => {
        const [lat, lon] = savedKnock.where[cc], a = on(lat, lon), o = Math.acos(Math.min(1, dot(a, home))), parts: V[][] = [[]];
        for (let i = 0; i <= 60; i++) { const u = i / 60, h = high(u, o) / Math.sin(o), p = turn(a.map((v, j) => (v * Math.sin((1 - u) * o) + home[j] * Math.sin(u * o)) * h)); if (seen(p)) parts.at(-1)!.push(flat(p)); else if (parts.at(-1)!.length) parts.push([]); }
        const foot = turn(a), line = parts.filter(l => l.length > 1).map(l => path(l, "l")).join(""); return (line && `<path d="${line}" stroke-opacity="${r(k * 0.88)}"/>`) + (seen(foot) ? `<path d="M${flat(foot).map(r).join(" ")}h0" stroke-width="${r(0.028 * S / (VIEW.far - foot[2]) / half)}"/>` : "");
    }).join("");
}
/** The jar as a stack of round slices, from the ground up. */
function jar() {
    const up = on(HOME[0], HOME[1]), x = [Math.cos(HOME[1] * rad), 0, -Math.sin(HOME[1] * rad)], z = [up[1] * x[2] - up[2] * x[1], up[2] * x[0] - up[0] * x[2], up[0] * x[1] - up[1] * x[0]];
    const slice = (w: number, y: number, color: string) => `<path d="${path(Array.from({ length: 20 }, (_, i) => { const t = i / 20 * Math.PI * 2; return flat(turn(up.map((v, j) => v * (1 + (0.4 + y) * SIZE) + (x[j] * Math.cos(t) + z[j] * Math.sin(t)) * w * SIZE))); }), "l")}z" fill="${color}"/>`;
    const stack = (side: number[][], color: string, n: number) => side.slice(1, -1).flatMap(([w, y], i, all) => i + 1 < all.length && all[i + 1][1] > y ? Array.from({ length: n }, (_, k) => slice(w + (all[i + 1][0] - w) * k / n, y + (all[i + 1][1] - y) * k / n, color)) : [slice(w, y, color)]).join("");
    return stack(JAR.slice(0, 8), "#e9dfd0", 3) + stack(HONEY, "#f79433", 1);
}
export function GET() {
    const { countries, where } = savedKnock; if (!drawn({ countries, where }).length) throw new Error("The globe has no lines");
    return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-S} ${-S} ${2 * S} ${2 * S}" width="${2 * S}" height="${2 * S}"><g fill="none" stroke-linecap="round"><circle r="${EDGE}" cy="${r(VIEW.up / VIEW.far / half * S)}" fill="#0c0a08" stroke="#f2850d" stroke-width="4"/>${land()}<g stroke="#fff4e6" stroke-width="2.2">${lines()}</g></g>${jar()}</svg>`, { headers: { "content-type": "image/svg+xml" } });
}
