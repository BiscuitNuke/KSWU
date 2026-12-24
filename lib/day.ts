import saved from "../content/busy-day.json";
import { KINDS as kinds, clock, story } from "../src/k/day.js";

// One loud day, kept on file. A page shows it with its date when the live feed has nothing to say.
// `end` is when it was read, in seconds. The words about a day, and the rule for a loud one, are in src/k/day.js.
export const KINDS: readonly string[] = kinds;   // the order of the five numbers in each hour
export const day = saved as { snapshot: string; end: number; lastHour: number; attacks: number; sources: number; remoteDesktop: number; heard: number; hourly: number[][] };
export const savedDay = { hours: day.hourly, end: day.end, attacks: day.attacks, desktop: day.remoteDesktop };
export const savedClock: string[] = clock(day.end), savedStory = story(savedDay, "live");
if (day.hourly.length !== 24 || day.hourly.some(h => h.length !== KINDS.length)) throw new Error("content/busy-day.json needs 24 hours of five numbers");
if (day.hourly.flat().reduce((a, b) => a + b, 0) !== day.attacks) throw new Error("content/busy-day.json: the hours don't add up to the total");
const said = new Date(day.end * 1000).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ");
if (said !== day.snapshot) throw new Error(`content/busy-day.json: end is ${said}, and snapshot says ${day.snapshot}`);
