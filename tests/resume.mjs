// The resume: one sheet of paper, black on white, with everything from lib/profile.ts on it and nothing of the site around it. No PDF, no phone number.
import { BASE, PAGES, size, visit } from "./lib.mjs"; import { profile, projects } from "../lib/profile.ts"; import * as cv from "../lib/resume.ts";
const pages = pdf => (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, flat = s => s.replace(/\s+/g, " ");
export default async browser => {
  if (!PAGES.includes("resume/")) return null; const problems = [], { p, c, faults } = await visit(browser, "resume/", { viewport: size("1280x800") });
  const html = await (await c.request.get(BASE + "resume/")).text(), words = flat(await p.locator("main").innerText()), has = (t, what) => { if (!words.includes(flat(t))) problems.push(`${what} is missing: ${t.slice(0, 60)}`); };
  if (/\.pdf\b|page1\.webp/i.test(html)) problems.push("it points to the PDF or to its picture"); if (/tel:|\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b/.test(html)) problems.push("something looks like a phone number");
  for (const t of [profile.name, profile.location, profile.email]) if (!words.toLowerCase().includes(t.toLowerCase())) problems.push(`${t} is missing`);
  for (const j of [...cv.jobs, ...cv.built]) for (const t of [j.name, j.role, j.note, j.stack, ...j.points]) if (t) has(t, "a job or a project"); for (const s of cv.skills) has(s.tools, "a skill");
  for (const x of projects) { const n = await p.locator(`main a[href="/projects/${x.slug}/"]`).count(), want = x.kind === "Garage" ? 0 : 1; if (n !== want) problems.push(`${x.name} is on it ${n} times`); }
  // The button prints, and only that.
  await p.evaluate(() => { window.print = () => { document.documentElement.dataset.printed = "yes"; }; }); await p.locator("#print").click(); if (!await p.evaluate(() => document.documentElement.dataset.printed)) problems.push("the button doesn't print");
  // On paper.
  for (const format of ["Letter", "A4"]) for (const printBackground of [false, true]) { const n = pages(await p.pdf({ format, printBackground })); if (n !== 1) problems.push(`${format} takes ${n} pages`); }
  await p.emulateMedia({ media: "print" });
  problems.push(...await p.evaluate(() => { const out = [], dark = v => { const [r, g, b, a = 1] = v.match(/[\d.]+/g).map(Number); return a > 0 && (r + g + b) < 700; };
    for (const e of document.querySelectorAll(".bar,#cli,#cliout,#site,.end,.slab,#print,.skip,#world")) if (e.checkVisibility()) out.push(`${e.id || e.className} is on the paper`);
    for (const e of document.querySelectorAll("html,body,main,main *")) { if (!e.checkVisibility()) continue; const css = getComputedStyle(e), bg = css.backgroundColor; if (dark(bg)) out.push(`${e.tagName} has the ground ${bg}`); if (e.textContent.trim() && css.color !== "rgb(0, 0, 0)" && css.color !== "rgb(7, 6, 6)") out.push(`${e.tagName} "${e.textContent.trim().slice(0, 20)}" has the color ${css.color}`); if (e.closest(".sheet") && !e.children.length && e.textContent.trim() && parseFloat(css.fontSize) < 10.6) out.push(`"${e.textContent.trim().slice(0, 20)}" is under 8 pt`); }
    for (const e of document.querySelectorAll(".sheet :is(article,li)")) if (getComputedStyle(e).breakInside !== "avoid") out.push(`${e.textContent.slice(0, 20)} can break over the edge of a page`);
    return [...new Set(out)].slice(0, 8); }));
  await c.close(); return [...faults, ...problems];
};
