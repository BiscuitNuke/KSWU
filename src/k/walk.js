import { $, $$, calm } from "./ui.js";

/* ── A phone's walk. The words hold still under the pinned picture, so each step fades out before the picture could cut into it. ── */
const walk = $(".walk"), shot = walk?.querySelector(".box"), said = $$(".walk [data-step] .stack");
if (shot) {
  const clear = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a))); let due = false;
  const fade = () => {
    due = false; const under = shot.offsetWidth > innerWidth * 0.9, edge = shot.getBoundingClientRect().bottom, tall = innerHeight; if (under && edge < 0) return;
    for (const w of said) {
      const r = w.getBoundingClientRect(), c = w.parentElement.getBoundingClientRect(), holds = getComputedStyle(w).position === "sticky", room = c.height - r.height; let o = 1;
      w.classList.toggle("long", under && r.height > tall - edge - 70);   // taller than the space under the picture, so let it scroll
      if (under && holds && room > 90) o = Math.min(clear(edge + r.height + 30, edge + r.height + 95, c.bottom), clear(edge + tall * 0.42, edge + tall * 0.2, r.top));
      else if (under && !holds && !w.classList.contains("long")) o = clear(edge - 60, edge + 10, r.top);
      if (calm) o = o < 0.99 ? 0 : 1;   // less motion: it is there or it is not, with no fade
      w.style.opacity = o === 1 ? "" : o.toFixed(2);
    }
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(fade); } }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); fade();
}

