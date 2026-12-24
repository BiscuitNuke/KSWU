// The straight key itself, in millimeters: x runs from the knob to the terminals, y up, and z toward the viewer.
// The shape comes from the training keys of the forties: a black base, a brass frame, a steel lever in the shape of a cross that turns between two screws,
// a spring under it, one screw for the spring and one for the gap, two contacts, and two terminals with the cable to the radio.
import * as T from "three";

const W = 1600, H = 1080, WIDE = 224;                    // the size of the picture, and how many mm it shows from left to right
const YAW = 0.5, PITCH = 0.62, PRESS = 3.1 * Math.PI / 180; // the view, and how far the lever turns
const PIVOT = [8, 27];

const mat = {
    brass: new T.MeshStandardMaterial({ color: "#ecbd7a", metalness: 1, roughness: 0.25 }),
    dull: new T.MeshStandardMaterial({ color: "#d8a765", metalness: 1, roughness: 0.38 }),
    steel: new T.MeshStandardMaterial({ color: "#d9d6d0", metalness: 1, roughness: 0.3 }),
    dark: new T.MeshPhysicalMaterial({ color: "#1b1918", roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.2 }),
    knob: new T.MeshPhysicalMaterial({ color: "#151312", roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.34 }),
    rubber: new T.MeshStandardMaterial({ color: "#24211f", roughness: 0.62 }),
    red: new T.MeshStandardMaterial({ color: "#b3261c", roughness: 0.5 }), white: new T.MeshStandardMaterial({ color: "#e9dfcf", roughness: 0.5 }),
    copper: new T.MeshStandardMaterial({ color: "#cf7a45", metalness: 1, roughness: 0.4 }), hole: new T.MeshStandardMaterial({ color: "#0b0908", roughness: 1 }),
};
const add = (to, shape, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(shape, mat[m]); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
const lathe = (to, m, points, x, y, z) => add(to, new T.LatheGeometry((points[0][1] > points.at(-1)[1] ? points.toReversed() : points).map(([r, h]) => new T.Vector2(r, h)), 72), m, x, y, z);
/** A plate with an outline of its own and its edges cut. The outline lies flat: x to the right, z toward the viewer. */
const plate = (to, m, s, high, y, cut = 0.8) => {
    const g = new T.ExtrudeGeometry(s, { depth: high - cut * 2, bevelThickness: cut, bevelSize: cut, bevelOffset: -cut, bevelSegments: 4, curveSegments: 200 }); g.rotateX(-Math.PI / 2); return add(to, g, m, 0, y + cut, 0);
};
const slab = (x0, x1, z, r) => { const s = new T.Shape(); s.moveTo(x0 + r, -z); s.lineTo(x1 - r, -z); s.absarc(x1 - r, -z + r, r, -Math.PI / 2, 0); s.lineTo(x1, z - r); s.absarc(x1 - r, z - r, r, 0, Math.PI / 2); s.lineTo(x0 + r, z); s.absarc(x0 + r, z - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, -z + r); s.absarc(x0 + r, -z + r, r, Math.PI, Math.PI * 1.5); return s; };
/** The head of a screw that you turn by hand: a disc with small teeth on its side. */
const knurl = (r, h) => { const s = new T.Shape(), n = 40; for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI, q = i % 2 ? r : r - 0.32; s[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, { depth: h - 1, bevelThickness: 0.5, bevelSize: 0.5, bevelOffset: -0.5, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.5, 0); return g; };
const rod = (to, m, r, h, x, y, z) => add(to, new T.CylinderGeometry(r, r, h, 40), m, x, y + h / 2, z);
const tube = (to, m, points, r, closed, tension = 0.5, n = 260) => { const c = new T.CatmullRomCurve3(points.map(q => new T.Vector3(...q)), false, "centripetal", tension); add(to, new T.TubeGeometry(c, n, r, 20), m); return c; };
const thread = (to, r, h, x, y, z) => { rod(to, "dull", r - 0.25, h, x, y, z); const n = Math.round(h / 0.9); for (let i = 0; i < n; i++) { const t = add(to, new T.TorusGeometry(r - 0.2, 0.24, 8, 36), "brass", x, y + (i + 0.5) * h / n, z); t.rotation.x = Math.PI / 2; } };

function key() {
    const still = new T.Group(), arm = new T.Group();
    // The base, with a screw in the two corners that the terminals leave free.
    const corners = [[-43, 31], [-43, -31]];
    plate(still, "dark", slab(-51, 60, 39, 8), 8, 0, 1.4);
    for (const [x, z] of corners) { lathe(still, "brass", [[0, 1.1], [2.2, 1], [3.4, 0.3], [3.6, 0]], x, 8, z); const s = add(still, new T.BoxGeometry(6, 0.3, 0.8), "hole", x, 9, z); s.rotation.y = x + z; }
    // The frame: a brass oval, and the two posts that hold the lever.
    const oval = new T.Shape().absellipse(-1, 0, 40, 27, 0, Math.PI * 2); plate(still, "dull", oval, 4, 8, 0.9);
    for (const [x, z] of [[-9, 20], [25, -17], [25, 17], [-9, -20]]) { lathe(still, "brass", [[0, 0.7], [1.6, 0.6], [2.6, 0]], x, 12, z); const s = add(still, new T.BoxGeometry(4.4, 0.3, 0.6), "hole", x, 12.7, z); s.rotation.y = z; }
    for (const side of [-1, 1]) {
        const s = new T.Shape(); s.moveTo(-7, 0); s.lineTo(7, 0); s.lineTo(5, 15); s.absarc(0, 15, 5, 0, Math.PI); s.lineTo(-7, 0);
        const g = new T.ExtrudeGeometry(s, { depth: 5, bevelThickness: 0.7, bevelSize: 0.7, bevelOffset: -0.7, bevelSegments: 4, curveSegments: 30 }); g.translate(0, 0, -2.5); add(still, g, "brass", PIVOT[0], 12, side * 20);
        const flat = (geo, m, z) => { const o = add(still, geo, m, PIVOT[0], PIVOT[1], side * z); o.rotation.x = side * Math.PI / 2; return o; };
        flat(knurl(5.4, 2.6), "brass", 23.6); flat(new T.CylinderGeometry(2, 2, 10, 32), "dull", 28); flat(knurl(4.6, 5), "brass", 29); flat(new T.CylinderGeometry(1.7, 1.7, 9, 32), "steel", 14);
    }
    // The lower contact, on a strip that doesn't touch the frame.
    lathe(still, "dark", [[0, 1], [6.4, 1], [6.8, 0.6], [6.8, 0]], -29, 12, 0); lathe(still, "brass", [[0, 6.9], [2.7, 6.9], [3, 6.6], [3, 4], [5, 3.2], [5, 1]], -29, 12, 0);
    // The spring, and the pin that it sits on.
    lathe(still, "brass", [[0, 1.6], [4.4, 1.6], [4.8, 1.2], [4.8, 0]], -13, 12, 0);
    { const pts = []; for (let i = 0; i <= 260; i++) { const a = i / 260 * Math.PI * 2 * 5.5; pts.push(new T.Vector3(Math.cos(a) * 3.3, 14 + i / 260 * 10.6, Math.sin(a) * 3.3)); } const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 500, 0.55, 10); add(still, g, "steel", -13, 0, 0); }
    // Where the gap screw comes down.
    lathe(still, "steel", [[0, 1.4], [3.4, 1.4], [3.8, 1], [3.8, 0]], 33, 12, 0);
    // The two terminals. Each one holds the bare end of a wire under its cap.
    for (const z of [-24, 24]) {
        lathe(still, "brass", [[0, 17], [3.9, 17], [4.2, 16.7], [4.2, 3], [5.8, 2.6], [6.2, 2.2], [6.2, 0]], 48, 8, z);
        const hole = add(still, new T.CylinderGeometry(1.5, 1.5, 8.6, 24), "hole", 48, 19, z); hole.rotation.z = Math.PI / 2;
        rod(still, "dull", 2, 4, 48, 25, z); const cap = add(still, knurl(5.6, 5), "brass", 48, 27.4, z); cap.rotation.y = z;
    }

    // The lever: a cross of steel. Its front arm goes down and then runs flat to the knob.
    const bar = new T.Shape(), w = 4.6; bar.moveTo(-34, w); bar.lineTo(0, w); bar.quadraticCurveTo(4.6, w, 5, 9); bar.lineTo(5, 14.4); bar.lineTo(11, 14.4); bar.lineTo(11, 9); bar.quadraticCurveTo(11.4, w, 16, w); bar.lineTo(33, w); bar.absarc(33, 0, 6, Math.PI / 2.6, -Math.PI / 2.6, true); bar.lineTo(16, -w); bar.quadraticCurveTo(11.4, -w, 11, -9); bar.lineTo(11, -14.4); bar.lineTo(5, -14.4); bar.lineTo(5, -9); bar.quadraticCurveTo(4.6, -w, 0, -w); bar.lineTo(-34, -w); bar.lineTo(-34, w);
    const g = new T.ExtrudeGeometry(bar, { depth: 2.6, bevelThickness: 0.7, bevelSize: 0.7, bevelOffset: -0.7, bevelSegments: 3, curveSegments: 24 }); g.rotateX(-Math.PI / 2); add(arm, g, "steel", 0, PIVOT[1] - 1.3, 0);
    { const s = new T.Shape(), y = PIVOT[1]; s.moveTo(-33.4, y - 2); s.bezierCurveTo(-46, y - 2, -48, y - 9.5, -60, y - 9.5); s.lineTo(-84, y - 9.5); s.lineTo(-84, y - 5.7); s.lineTo(-60, y - 5.7); s.bezierCurveTo(-46, y - 5.7, -44, y + 2, -33.4, y + 2); s.lineTo(-33.4, y - 2);
        const f = new T.ExtrudeGeometry(s, { depth: 7.8, bevelThickness: 0.7, bevelSize: 0.7, bevelOffset: -0.7, bevelSegments: 3, curveSegments: 40 }); f.translate(0, 0, -3.9); add(arm, f, "steel"); }
    // The knob: flat, wide, and hollow on top where two fingers rest, with the skirt below it that keeps them off the lever.
    lathe(arm, "knob", [[0, 0], [15.4, 0], [16.6, 0.5], [17, 1.4], [16.6, 2.2], [9, 3], [8.2, 4], [8.4, 5.2], [12, 6], [14.6, 6.6], [15.8, 7.8], [16, 9.4], [15.4, 10.7], [14.2, 11.3], [12.6, 11.2], [10, 10.6], [7, 10.25], [4, 10.2], [0, 10.2]], -84, PIVOT[1] - 5.7, 0);
    // The upper contact, the screw for the spring and the one for the gap. Each has a nut that locks it.
    lathe(arm, "brass", [[0, -4.4], [2.6, -4.4], [2.9, -4.1], [2.9, 0]], -29, PIVOT[1] - 2, 0); lathe(arm, "brass", [[0, 1.6], [3.2, 1.5], [3.9, 0.9], [3.9, 0]], -29, PIVOT[1] + 2, 0);
    for (const [x, up] of [[-13, 5.6], [33, 5]]) { add(arm, knurl(6, 2.6), "brass", x, PIVOT[1] + 2, 0); thread(arm, 2.3, up, x, PIVOT[1] + 4.4, 0); add(arm, knurl(6.2, 4.6), "brass", x, PIVOT[1] + 4.4 + up, 0); const top = add(arm, new T.BoxGeometry(9, 0.25, 0.9), "hole", x, PIVOT[1] + 9 + up, 0); top.rotation.y = 0.5 + x; }
    rod(arm, "dull", 2, 11, 33, 14.6, 0);
    return { still, arm };
}

const cam = new T.OrthographicCamera(-WIDE / 2, WIDE / 2, WIDE * H / W / 2, -WIDE * H / W / 2, 1, 900), LOOK = new T.Vector3(0.5, 0, 28);
{ const d = new T.Vector3(-Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH)); cam.position.copy(LOOK).addScaledVector(d, 420); cam.lookAt(LOOK); cam.updateMatrixWorld(); }
const see = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
/** The place on the table, or at another height, that lies behind a place in the picture. */
const lay = (x, y, up) => { const a = new T.Vector3(x / W * 2 - 1, 1 - y / H * 2, -1).unproject(cam), d = new T.Vector3(); cam.getWorldDirection(d); return a.addScaledVector(d, (up - a.y) / d.y); };

/** The cable. It leaves the terminals, goes around the key and runs below it to the left, and its plug points down at the bottom edge, where the page has the jack. */
const ROUTE = [[1380, 440], [1478, 505], [1522, 625], [1470, 750], [1330, 820], [1130, 838], [930, 868], [740, 905], [560, 905], [400, 850], [275, 830], [200, 885], [190, 960]], R = 3.1;
function cable(to) {
    const ground = ROUTE.map(([x, y]) => lay(x, y, R).toArray()), start = new T.Vector3(...ground[0]);
    const c = tube(to, "rubber", ground, R, false, 0.5, 700);
    // Two wires come out of the sheath and go to the terminals.
    const dir = c.getTangent(0).negate(); lathe(to, "rubber", [[0, 0], [R + 0.7, 0], [R + 0.9, 0.5], [R + 0.9, 7], [R, 7.6]], 0, 0, 0).position.copy(start); to.children.at(-1).quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().negate());
    for (const [z, m] of [[-24, "red"], [24, "white"]]) {
        const s = start.clone().addScaledVector(dir, -1), end = new T.Vector3(56, 19, z);
        tube(to, m, [s.toArray(), start.clone().addScaledVector(dir, 8).add(new T.Vector3(0, 1.5, z / 14)).toArray(), [66, 12, z * 0.72], [60, 19, z * 0.98], end.toArray()], 1.25, false, 0.5, 120);
        tube(to, "copper", [end.toArray(), [52, 19, z], [47, 19, z]], 0.7, false, 0.5, 12);
    }
    // The plug: a boot, a black grip and a brass collar. The rest of it is in the jack.
    const a = lay(190, 940, R), b = lay(190, 1070, R), along = b.clone().sub(a).normalize(), up = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), along), far = a.distanceTo(b);
    const part = (m, pts) => { const o = lathe(to, m, pts, 0, 0, 0); o.position.copy(a); o.quaternion.copy(up); };
    part("rubber", [[R, 0], [4, 1], [4.6, far * 0.24], [0, far * 0.24]]); part("dark", [[0, far * 0.2], [5.6, far * 0.2], [6.3, far * 0.23], [6.3, far * 0.62], [5.9, far * 0.64], [0, far * 0.64]]); part("brass", [[0, far * 0.6], [3.2, far * 0.6], [3.2, far * 1.2], [0, far * 1.2]]);
    return c;
}

/** What the metal reflects: a dark room with a wide window, a lamp, and the orange page that the key stands on. */
function room(gl) {
    const s = new T.Scene(), box = (c, power, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(power), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(60, 32, 16), new T.MeshBasicMaterial({ color: "#3a3530", side: T.BackSide })));
    // Behind the key and up: what every flat top reflects. Then the window at the left, a strip at the right, and two strips behind the viewer, which draw the bright lines on the round brass.
    box("#fff1de", 1.35, 70, 26, 22, 30, -36); box("#fff3e2", 5.5, 30, 16, -30, 30, 8); box("#ffffff", 2.6, 8, 40, 42, 16, 6);
    box("#fff0dc", 3.4, 9, 40, -34, 10, 34); box("#ffe2bd", 1.5, 16, 34, 8, 8, 46); box("#9a7a55", 0.62, 130, 130, 0, -24, 0);
    // Two bright stripes on the table. A round post that you see from above reflects the table, and it looks flat without them.
    box("#fff0dc", 3, 7, 34, -30, -20, 12); box("#ffd9a8", 1.7, 5, 30, 22, -18, 24);
    return new T.PMREMGenerator(gl).fromScene(s, 0.015).texture;
}

const GROUND = new T.ShadowMaterial({ color: 0, opacity: 1 }), MASK = new T.MeshBasicMaterial({ colorWrite: false });

export async function draw(passes) {
    const gl = new T.WebGLRenderer({ canvas: document.querySelector("canvas"), alpha: true, antialias: false }); gl.setSize(W, H, false); gl.setClearColor(0, 0); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NoToneMapping;
    const s = new T.Scene(), { still, arm } = key(), path = cable(still), table = new T.Mesh(new T.PlaneGeometry(900, 900), GROUND); table.rotation.x = -Math.PI / 2; table.receiveShadow = true; s.add(still, arm, table); s.environment = room(gl); s.environmentIntensity = 0.62; mat.dark.envMap = mat.knob.envMap = s.environment;   // a black thing takes less of the room
   
    const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 900 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.08; s.add(sun, sun.target);
    const rt = new T.WebGLRenderTarget(W, H, { type: T.FloatType, samples: 0 }), buf = new Float32Array(W * H * 4), sum = { still: new Float32Array(W * H * 4), full: new Float32Array(W * H * 4), lever: new Float32Array(W * H * 4) };
    const parts = []; s.traverse(o => o.isMesh && parts.push([o, o.material]));
    const shot = name => { gl.setRenderTarget(rt); gl.clear(); gl.render(s, cam); gl.readRenderTargetPixels(rt, 0, 0, W, H, buf); const to = sum[name]; for (let i = 0; i < buf.length; i++) to[i] += buf[i]; };
    const halton = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
    for (let i = 1; i <= passes; i++) {
        // Most of the light comes from a window behind the left shoulder. The rest comes from all over the sky, which darkens the corners.
        const main = i % 5 < 3, u = halton(i, 2), v = halton(i, 3), d = new T.Vector3();
        if (main) d.set(-0.62 + (u - 0.5) * 0.5, 1, -0.1 + (v - 0.5) * 0.55); else { const r = Math.sqrt(u) * 0.96, a = v * Math.PI * 2; d.set(Math.cos(a) * r, Math.sqrt(1 - r * r), Math.sin(a) * r); }
        d.normalize(); sun.position.copy(d).multiplyScalar(420).add(LOOK); sun.target.position.copy(LOOK); sun.intensity = main ? 3.4 : 1.5; GROUND.opacity = main ? 0.72 : 0.42;
        cam.setViewOffset(W, H, halton(i, 5) - 0.5, halton(i, 7) - 0.5, W, H);
        arm.visible = false; shot("still"); arm.visible = true;
        // The same again with the shadow of the lever, but without the lever.
        arm.traverse(o => { if (o.isMesh) { o.material = MASK; o.material.depthWrite = false; } }); shot("full");
        // Only the lever. Everything in front of it cuts it off.
        for (const [o, m] of parts) o.material = m; MASK.depthWrite = true; still.traverse(o => { if (o.isMesh) o.material = MASK; }); table.visible = false; shot("lever"); table.visible = true; for (const [o, m] of parts) o.material = m;
    }
    cam.clearViewOffset(); cam.updateProjectionMatrix();
    const film = x => { x *= 1.02; return Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); }, srgb = x => x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055, layers = {};
    const picture = async pixel => { const c = new OffscreenCanvas(W, H), g = c.getContext("2d"), out = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [r, gr, b, a] = pixel(((H - 1 - y) * W + x) * 4, x, y), k = (y * W + x) * 4; out.data[k] = r * 255 + 0.5; out.data[k + 1] = gr * 255 + 0.5; out.data[k + 2] = b * 255 + 0.5; out.data[k + 3] = a * 255 + 0.5; } g.putImageData(out, 0, 0); const bytes = new Uint8Array(await (await c.convertToBlob({ type: "image/png" })).arrayBuffer()); let t = ""; for (let i = 0; i < bytes.length; i += 32768) t += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(t); };
    // A shadow on the table fades before it reaches the edge of the picture.
    const fade = (x, y) => { const k = Math.min(1, Math.min(x, W - x, y, H - y) / 70); return k * k * (3 - 2 * k); };
    const paint = from => (i, x, y) => { const a = from[i + 3] / passes; if (a < 0.002) return [0, 0, 0, 0]; if (from[i] + from[i + 1] + from[i + 2] < 1e-4 * passes) return [0, 0, 0, a * fade(x, y)]; return [0, 1, 2].map(k => srgb(film(from[i + k] / passes / a))).concat(Math.min(1, a)); };
    layers.still = await picture(paint(sum.still)); layers.lever = await picture(paint(sum.lever));
    // How much darker each place gets when the lever is there, as black that you can see through.
    layers.shade = await picture((i, x, y) => { const a0 = Math.min(1, sum.still[i + 3] / passes), a1 = Math.min(1, sum.full[i + 3] / passes), lum = (f, n) => 0.3 * f[n] + 0.6 * f[n + 1] + 0.1 * f[n + 2], l0 = lum(sum.still, i) / passes, l1 = lum(sum.full, i) / passes; const solid = l0 > 0.004 ? 1 - srgb(film(l1 / a0)) / srgb(film(l0 / a0)) : 0, table = a0 < 0.998 ? 1 - (1 - a1) / Math.max(0.001, 1 - a0) : 0; const a = Math.max(solid, l0 > 0.004 ? 0 : table); return [0, 0, 0, Math.max(0, Math.min(1, a)) * fade(x, y)]; });
    // The turn of the lever, as the page has to do it on a flat picture.
    const o = see(new T.Vector3(...PIVOT, 0)), px = see(new T.Vector3(PIVOT[0] + 1, PIVOT[1], 0)).map((v, k) => v - o[k]), up = see(new T.Vector3(PIVOT[0], PIVOT[1] + 1, 0)).map((v, k) => v - o[k]), sin = Math.sin(PRESS), cos = Math.cos(PRESS);
    const px2 = px.map((v, k) => v * cos + up[k] * sin), up2 = up.map((v, k) => v * cos - px[k] * sin), det = px[0] * up[1] - px[1] * up[0], inv = [up[1] / det, -px[1] / det, -up[0] / det, px[0] / det];
    const m = [px2[0] * inv[0] + up2[0] * inv[1], px2[1] * inv[0] + up2[1] * inv[1], px2[0] * inv[2] + up2[0] * inv[3], px2[1] * inv[2] + up2[1] * inv[3]].map(v => +v.toFixed(5)), n = 90;
    const line = path.getSpacedPoints(n).map(q => see(q).map(v => +v.toFixed(1)));
    return { layers, plan: { width: W, height: H, turn: m, pivot: [+(o[0] / W * 100).toFixed(2), +(o[1] / H * 100).toFixed(2)], thick: +(R * 2 * W / WIDE).toFixed(1), cable: line, knob: see(new T.Vector3(-84, PIVOT[1] + 5, 0)).map(Math.round), box: [see(new T.Vector3(-101, 20, 0))[0], see(new T.Vector3(60, 30, -39))[1], see(new T.Vector3(60, 0, 39))[0], see(new T.Vector3(-51, 0, 39))[1]].map(Math.round) } };
}
