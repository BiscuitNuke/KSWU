// International Morse code (ITU-R M.1677). One unit is a dot. A dash is 3, the space inside a letter is 1, between letters 3, and between words 7.
export const CODE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", 0: "-----", "?": "..--..", "/": "-..-.", ".": ".-.-.-", ",": "--..--" };
const LETTERS = Object.fromEntries(Object.entries(CODE).map(([l, c]) => [c, l]));
/** The letter for some dots and dashes, or nothing if there is none. */
export const letter = code => LETTERS[code] || "";
/** When the key goes down and up again for a text, in units: [down, up, the letter's place in the text, its dots and dashes so far]. */
export function strokes(text) {
  const out = []; let t = 0;
  [...text].forEach((l, i) => { if (l === " ") { t += 4; return; } [...CODE[l]].forEach((s, k) => { const long = s === "." ? 1 : 3; out.push([t, t + long, i, CODE[l].slice(0, k + 1)]); t += long + 1; }); t += 2; });   // a letter ends in 3 units of nothing, and a space adds 4
  return out;
}
/** Reads what a hand sends. It learns how long a dot is while you go, as nobody starts at the right speed. Give it the length of each press, and ask wait() how long to leave before a letter or a word is over. */
export function ear(dot = 110) {
  return {
    code: "",
    press(ms) { const long = ms > dot * 2; dot = Math.min(220, Math.max(45, dot * 0.7 + (long ? ms / 3 : ms) * 0.3)); this.code += long ? "-" : "."; return this.code; },
    done() { const l = letter(this.code) || "?"; this.code = ""; return l; },
    wait: () => [Math.max(dot * 2.2, Math.min(520, dot * 5 - 200)), Math.max(dot * 5, 900)],
  };
}
