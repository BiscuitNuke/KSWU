import { getNow } from "./content";
import { stops } from "../src/k/plan.js";

export type Stop = { name: string; when: string; from: number; to: number };
/** The text of /now/, one part for each headline. A bot writes it, so nothing here depends on how many there are or what they say. */
const now = getNow(), plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
/** Keeps a short word with a dash in one piece, so that "Co-op" never ends a line as "Co-". Only in the text, not in a tag. */
const whole = (html: string) => html.replace(/>[^<]+/g, t => t.replace(/\b(?:\w{2,5}-\w{2,3}|Wi-Fi \d)\b/g, w => `<span class="nb">${w}</span>`));
export const updated = now.updated;
export const parts = now.html.split(/(?=<h2>)/).filter(p => p.startsWith("<h2>")).map(p => {
    const [, title, html] = p.match(/^<h2>([\s\S]*?)<\/h2>([\s\S]*)$/)!, name = plain(title);
    return { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name, html: whole(html) };
});
/** The dates come out of the same text, so the track always says what he says. */
export const plan = stops(plain(now.html)) as Stop[];
/** A patch panel has twelve ports, and a year has twelve months. The last one is the last date. */
export const ports = plan.length ? Array.from({ length: 12 }, (_, i) => Math.max(...plan.map(s => s.to)) - 11 + i) : [];
