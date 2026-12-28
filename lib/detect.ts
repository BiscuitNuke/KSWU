// The saved copy of my detection rules. The pages are built from it, and the browser puts the live ones in its place.
import saved from "./detections.json";
import { clean } from "../src/k/detect.js";

export type Rule = { id: string; title: string; level: string; source: string; state: string; what: string; tests: number; techniques: string[]; blind: string | null; logic: string | null; sample: string | null; day: number | null; month: number | null; last: number | null };
export type Rules = { made: number; rules: Rule[]; tests: number; run: { t: number; passed: number; failed: number; live: boolean; drift: number } | null };
const read = clean(saved) as Rules | null;
if (!read || read.rules.length !== saved.rules.length) throw new Error(`lib/detections.json: ${read ? saved.rules.length - read.rules.length : "all"} of the rules aren't in the right form. Look at clean() in src/k/detect.js`);
export const detections = read;
