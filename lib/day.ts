import saved from "../content/busy-day.json";

// One loud day, kept on file. A page shows it with its date when the live feed has nothing to say.
export const KINDS = ["ssh", "web", "smb", "ics", "other"] as const;   // the order of the five numbers in each hour
export const day = saved as { snapshot: string; lastHour: number; attacks: number; sources: number; remoteDesktop: number; hourly: number[][] };
if (day.hourly.length !== 24 || day.hourly.some(h => h.length !== KINDS.length)) throw new Error("content/busy-day.json needs 24 hours of five numbers");
if (day.hourly.flat().reduce((a, b) => a + b, 0) !== day.attacks) throw new Error("content/busy-day.json: the hours don't add up to the total");
