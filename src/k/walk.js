import { $, $$, calm } from "./ui.js";
/** How far x is on its way from a to b, from 0 to 1. */
export const part = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** Calls draw() now and at most once a frame while the page scrolls or changes its size. Gives back what asks for one more. */
export const often = draw => { let due; const run = () => { due = 0; draw(); }, ask = () => { due ||= requestAnimationFrame(run); }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); draw(); return ask; };

/* ── A phone's walk. The words hold still under the pinned picture, so each step fades out before the picture could cut into it. ── */
const walk = $(".walk"), shot = walk?.querySelector(".box"), said = $$(".walk [data-step] .stack");
const fade = (e, o) => { e.style.opacity = calm ? +(o > 0.01) : o; };   // less motion: it is there or it is not, with no fade. It goes when the next one is already there, so the space under the picture is never empty
if (shot) {
  often(() => {
    const under = shot.offsetWidth > innerWidth * 0.9, edge = shot.getBoundingClientRect().bottom, tall = innerHeight; if (under && edge < 0) return;
    for (const w of said) {
      const r = w.getBoundingClientRect(), c = w.parentElement.getBoundingClientRect(), holds = getComputedStyle(w).position === "sticky", room = c.height - r.height, long = under && r.height > tall - edge - 70;
      w.classList.toggle("long", long);   // taller than the space under the picture, so let it scroll
      fade(w, under && holds && room > 90 ? Math.min(part(edge + r.height + 8, edge + r.height + 75, c.bottom), part(edge + tall * 0.5, edge + tall * 0.3, r.top)) : 1);
      // Words that scroll go one by one: the title, the text, the buttons. Each stays until it is at the picture.
      for (const k of w.children) fade(k, under && !holds && !long ? part(edge - 14, edge + 18, k.getBoundingClientRect().top) : 1);
    }
  });
}

