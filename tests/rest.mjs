// When the visitor stops, the scene stops. The loops that may go on (a turning object, the coolant) are held still with ksw.hold.
import { PAGES, name, scenes, show, visit } from "./lib.mjs"; import { grab, keepDrawing } from "./pixels.mjs";
const differ = (a, b) => { let n = 0; for (let i = 0; i < a.d.length; i += 4) if (a.d.readUInt32LE(i) !== b.d.readUInt32LE(i)) n++; return n; };
export default async browser => {
  const problems = []; let looked = 0;
  for (const url of PAGES) {
    const { p, c } = await visit(browser, url, { motion: true });
    for (const id of await scenes(p)) {
      await show(p, id); await p.evaluate(() => { window.ksw.hold = true; }); looked++;
      // Something that eases to its place needs a number of frames, and those are slow here. So wait until it stands still, but not forever.
      let was = await grab(p, id), n = 1; for (let i = 0; i < 12 && n; i++) { await keepDrawing(p, 1000); const now = await grab(p, id); n = differ(was, now); was = now; }
      if (!n) { await keepDrawing(p, 1000); n = differ(was, await grab(p, id)); }
      await p.evaluate(() => { window.ksw.hold = false; }); if (n) problems.push(`/${name(url)} ${id}: ${n} pixels still change while nothing happens`);
    }
    await c.close();
  }
  return looked ? problems : null;
};
