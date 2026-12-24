// Raskal AI: a job wakes the desktop, the right model takes it, and nothing leaves the house before somebody says yes.
import { PAGES, show, size, visit } from "./lib.mjs"; import { grab } from "./pixels.mjs";
const URL = "projects/raskalai/";
const JOBS = { easy: [/^Handled at home\.$/, "on,,,"], real: [/^Handled at home\. Took a bigger one\.$/, ",on,,"], stuck: [/^Send one question out\?/, ",tried,tried,asks"] }, ENDS = { yes: [/Sent\. One question, scrubbed first\.$/, ",tried,tried,on"], no: [/Fine\. It stays in the house\.$/, ",tried,tried,no"] };
const read = p => p.evaluate(() => { const seen = e => e.checkVisibility({ visibilityProperty: true }); return { said: [...document.querySelectorAll("#said p,#said dd")].filter(seen).map(e => e.textContent).join(" "), steps: [...document.querySelectorAll("#steps li")].map(e => e.dataset.is || "").join(), asks: seen(document.querySelector("#ask")), tall: document.querySelector("#job").offsetHeight, src: document.querySelector("#job .box img").src }; });
export default async (browser, { app }) => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x);

  // The words, by hand and by key, without the 3D.
  { const { p, c, faults } = await visit(browser, URL, { world: false }), first = await read(p), same = async what => { const r = await read(p); if (r.tall !== first.tall) bad(`${what} moves the page by ${r.tall - first.tall} px`); return r; };
    if (!/sleeps/.test(first.said) || first.steps !== ",,," || first.asks || !/-asleep\.webp$/.test(first.src)) bad(`at first it says ${JSON.stringify(first)}`);
    for (const [job, [words, steps]] of Object.entries(JOBS)) { await p.click(`#pick [data-job=${job}]`); const r = await same(job); if (!words.test(r.said) || r.steps !== steps || r.asks !== (job === "stuck")) bad(`${job}: ${JSON.stringify(r)}`); if (!/-on\.webp$/.test(r.src) || (await c.request.get(r.src)).status() !== 200) bad(`${job}: the picture still sleeps`); }
    for (const [name, [words, steps]] of Object.entries(ENDS)) { await p.click("#pick [data-job=stuck]"); await p.focus(`#ask [data-say=${name}]`); await p.keyboard.press("Enter"); const r = await same(name); if (!words.test(r.said) || r.steps !== steps || r.asks) bad(`${name}: ${JSON.stringify(r)}`); if (await p.evaluate(() => document.activeElement.dataset.job) !== "stuck") bad(`${name}: the focus is lost`); }
    await p.keyboard.press("ArrowRight"); if ((await read(p)).steps !== JOBS.easy[1]) bad("the arrow keys don't go round");
    await p.fill("#cmd", "job real"); await p.keyboard.press("Enter"); if ((await read(p)).steps !== JOBS.real[1]) bad("the command job does nothing"); if (await p.locator(".tip:visible").count()) bad("a hint for the 3D shows without the 3D"); problems.push(...faults); await c.close(); }

  // Without scripts all of the answers are there, and no button that does nothing.
  { const { p, c } = await visit(browser, URL, { world: false, javaScriptEnabled: false }), r = await read(p); for (const [words] of Object.values(ENDS)) if (!new RegExp(words.source.replace("$", "")).test(r.said)) bad(`without scripts it doesn't say ${words}`); if (!/Took a bigger one/.test(r.said) || await p.locator("#pick button:visible,#ask button:visible").count()) bad("without scripts a job is missing, or a button shows"); await c.close(); }

  // The 3D: dark until there is a job, then the coolant runs. A part comes out by key and by mouse, says what it is and goes back.
  { const { p, c, faults } = await visit(browser, URL, { viewport: size("1280x800") }), light = async id => { const { d } = await grab(p, id, 0.25); let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] * d[i + 3] / 255; return n / d.length; }, state = () => p.evaluate(() => window.ksw.desk());
    await show(p, "#top"); if ((await state()).tubes) bad("3D: the coolant runs before there is a job"); const words = () => p.locator("#partsay").textContent();
    await p.focus("#top [data-bit=gpu]"); await p.keyboard.press("Enter"); await p.waitForTimeout(400); if ((await state()).out !== "gpu" || !/^The GPU/.test(await words())) bad("3D: the GPU doesn't come out by key"); await p.keyboard.press("Escape"); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400); if ((await state()).out || await words()) bad("3D: the GPU doesn't go back");
    const [x, y] = (await state()).bits.find(b => b.name === "pc2").at; await p.mouse.click(x - 20, y + 5); await p.waitForTimeout(400); if ((await state()).out !== "pc2") bad("3D: a click takes no part out"); await p.mouse.click(x, y); await p.mouse.move(3, 3); await p.waitForTimeout(400);
    await show(p, "#job"); const dark = await light("#job"); await p.click("#pick [data-job=easy]"); await p.waitForTimeout(600); const lit = await light("#job"); if (lit < dark * 1.25 || !(await state()).tubes) bad(`3D: it hardly wakes up, ${dark.toFixed(1)} to ${lit.toFixed(1)}`); if (!await p.locator("#top .tip").first().evaluate(e => !e.hidden)) bad("3D: no hint"); problems.push(...faults); await c.close(); }

  { const { p, c } = await visit(browser, URL, { viewport: size("390x844"), world: false }), tall = await p.evaluate(() => document.documentElement.scrollHeight / 844); if (tall > 9.05) bad(`it is ${tall.toFixed(2)} phone screens. The limit is 9`); await c.close(); }
  return problems;
};
