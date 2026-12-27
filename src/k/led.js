// What is on the sign, dot for dot: 256 x 64 LEDs. The page and the 3D both draw with this. No browser things in here, only a canvas context that somebody hands in.
export const WIDE = 256, TALL = 64;
// Letters of 5 x 7 dots, as on a real sign. Each one is five columns, and the lowest bit is the top row.
const SET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789->,.", CODE = "7C1211127C7F494949363E414141227F4141413E7F494949417F090909013E414151737F0808087F00417F41002040413F017F081422417F404040407F021C027F7F0408107F3E4141413E7F090909063E4151215E7F0919294626494949320301" + "7F01033F4040403F1F2040201F3F4038403F631408146303047804036159494D433E5149453E00427F40007249494946214149" + "4D331814127F1027454545393C4A49493141211109073649494936464949291E08080808080041221408004030000000606000" + "00";
/** Writes a line. `k` is how many LEDs one dot of a letter takes. Gives back where the line ends. With `right`, it ends at x. */
export function text(c, t, x, y, color, k = 1, right = false) {
  t = t.toUpperCase(); if (right) x -= t.length * 6 * k - k; c.fillStyle = color;
  for (const l of t) { const i = SET.indexOf(l); if (i >= 0) for (let q = 0; q < 5; q++) { const bits = parseInt(CODE.substr(i * 10 + q * 2, 2), 16); for (let r = 0; r < 7; r++) if (bits >> r & 1) c.fillRect(x + q * k, y + r * k, k, k); } x += 6 * k; }
  return x - k;
}
export const AMBER = "#ffb347", WHITE = "#ffffff", ORANGE = "#ff8a1c", GREY = "#8a7a6a";
const black = c => { c.fillStyle = "#000"; c.fillRect(0, 0, WIDE, TALL); };
/** Example flights, the same as on the first version of this page. `bar` is the color of the airline, green for a rare type and red for the military. */
export const FLIGHTS = [
  { call: "DAL1932", route: "ATL>BOS", type: "A321neo", how: "FL350 482KT", more: "12NM NE", bar: "#3b82f6" },
  { call: "JBU677", route: "JFK>ORD", type: "E190", how: "FL240 410KT", more: "9NM SE", bar: "#38bdf8" },
  { call: "UPS2941", route: "SDF>YYZ", type: "B767F", how: "FL370 505KT", more: "4NM W", bar: "#d97706" },
  { call: "N512KS", route: "LOCAL", type: "C172", how: "4500FT 108KT", more: "RARE", bar: "#22c55e" },
  { call: "RCH471", route: "MIL", type: "C-17A", how: "FL290 440KT", more: "MIL", bar: "#ef4444" },
];
const line = (c, y, a, b, one, two = one) => { text(c, a, 14, y, one, 2); if (b) text(c, b, WIDE - 5, y, two, 2, true); };
export function flight(c, f) { black(c); c.fillStyle = f.bar; c.fillRect(3, 3, 5, 58); line(c, 4, f.call, f.route, AMBER); line(c, 25, f.type, "", WHITE); line(c, 46, f.how, f.more, ORANGE, f.more === "RARE" ? "#4ade80" : f.more === "MIL" ? "#f87171" : ORANGE); }
/** The plane that is on the real sign now. The feed says the type and a rounded height, and nothing else. */
export function real(c, { type, alt_ft }) { black(c); c.fillStyle = ORANGE; c.fillRect(3, 3, 5, 58); const long = type.length > 19; text(c, "On the wall now", 14, 5, AMBER, 1); text(c, type.slice(0, long ? 38 : 19), 14, long ? 28 : 24, WHITE, long ? 1 : 2); if (alt_ft) text(c, alt_ft.toLocaleString("en-US") + " ft", 14, 45, ORANGE, 2); }
export { black };
