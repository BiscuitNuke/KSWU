// How sharp the 3D is drawn. It starts at the full sharpness of the screen, up to 2 pixels for each pixel of the page.
// A machine that is slow for a while gets 1.5 and then 1. After some calm seconds it tries to go up again. If that was too much, it waits longer the next time.
// A phone that saves power shows 30 frames a second, whatever it draws. If less sharpness changes nothing, a phone gets it back and is left alone.
// No browser things in here, so a test can feed it made-up times.
const SLOW = 42, CALM = 36, WAIT = 6000;   // ms. A screen that shows 30 frames a second, as a laptop does to save power, takes 33 for each one, and that is fine
const BRISK = 24, EASY = 20;   // The same for a phone, where a finger is on the page and feels each late frame
const MOST = 16e6;   // pixels in all. A window of 2560 x 1440 at 2 has 14.7 million. More than this takes a lot of memory and nobody sees it
export function pacer(phone = false) {
  let brisk = phone, tried = 0, steps = [1], at = 0, worn = false, skip = 6, seen = [], time = 0, slow = 0, calm = 0, wait = WAIT, since = Infinity;
  const clear = () => { seen = []; time = 0; };
  return {
    get ratio() { return steps[at]; },
    /** Full sharpness for this screen and window. */
    get top() { return steps[0]; },
    /** Slow at the lowest step too. Then only draw when something moves. */
    get worn() { return worn; },
    /** The screen has `dpr` pixels for each pixel of the page. A step that was taken down stays down. */
    fit(dpr, w = 1, h = 1) { const top = Math.min(dpr, 2, Math.max(1, Math.sqrt(MOST / (w * h)))), old = steps[at]; steps = [top, ...[1.5, 1].filter(s => s < top)]; at = at ? Math.max(0, steps.findIndex(s => s <= old)) : 0; },
    /** The next frames don't count: a scene is being built, or the page was away. */
    rest(frames = 6) { skip = Math.max(skip, frames); clear(); },
    /** One frame took `dt` ms. Answers true when the sharpness or worn changed. */
    frame(dt) {
      if (skip > 0) { skip--; return false; } if (dt > 1500) { clear(); return false; }
      seen.push(dt); time += dt; if (seen.length < 5 || time < 900) return false;
      // The middle one of about a second. One long frame can't change it.
      const mid = seen.sort((a, b) => a - b)[seen.length >> 1], took = time; clear(); since += took;
      if (mid > (brisk ? BRISK : SLOW)) {
        calm = 0; if (++slow < 2) return false; slow = 0;
        if (brisk && tried && mid > tried * 0.92) { brisk = false; tried = 0; if (worn) worn = false; else if (at) at--; return true; } tried = mid; if (since < 15000) wait = Math.min(wait * 3, 120000); since = Infinity;
        if (at < steps.length - 1) { at++; return true; } const was = worn; worn = true; return !was;
      }
      slow = tried = 0; if (!at && !worn) { if (since > 60000) wait = WAIT; return false; }
      calm = mid <= (brisk ? EASY : CALM) ? calm + took : 0; if (calm < wait) return false;
      calm = since = 0; if (worn) worn = false; else at--; return true;
    },
  };
}
