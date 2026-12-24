// What /attacks/ says, apart from what the feed says. The words about a day are in src/k/knock.js.
import knocks from "../content/busy-knock.json";
import { day, savedDay } from "./day";

type Knock = {
    hours: number[][]; end: number; attacks: number; desktop: number; sources: number;
    countries: [code: string, name: string, attacks: number][]; where: Record<string, [lat: number, lon: number]>;
    events: { t: number; cc: string; k: number }[]; kinds: number[]; pots: [string, number][]; passwords: [string, number][]; family: string; seen: Record<string, number>;
};
/** The saved day of Home, with its countries, its doors and its passwords. It was read at the same moment. */
export const savedKnock: Knock = {
    ...savedDay, sources: day.sources, countries: knocks.countries as [string, string, number][], where: knocks.where as unknown as Record<string, [number, number]>, events: [], kinds: [0, 1, 2, 3, 4].map(k => day.hourly.reduce((a, h) => a + h[k], 0)), pots: [], passwords: knocks.passwords as [string, number][], family: "", seen: knocks.techniques,
};

/** The five doors. `k` is the place of its number in each hour. */
export const doors: { id: string; k: number; name: string; text: string }[] = [
    { id: "windows", k: 2, name: "Windows", text: "Fake remote desktop, file shares and databases." },
    { id: "ssh", k: 0, name: "SSH and Telnet", text: "A fake Linux box. Guess the password and you get a shell that goes nowhere." },
    { id: "web", k: 1, name: "Web and printers", text: "Web apps, APIs, Elasticsearch, and printers for whoever wants to print something." },
    { id: "ics", k: 3, name: "Industrial", text: "Modbus, IEC 104, BACnet and power meters. The kind of gear that should never have been online." },
    { id: "odds", k: 4, name: "Odds and ends", text: "Internet phones, mail, Android debug and plain scans." },
];

/** From the trap to this page. */
export const steps: { name: string; what: string }[] = [
    { name: "Honeypot", what: "T-Pot runs on its own VM in an isolated zone. It can open web connections for updates and talk to the SIEM. Everything else going out is blocked, and upload is capped at 20 Mbps." },
    { name: "SIEM", what: "A Wazuh agent ships every honeypot log to my Wazuh server, which raises findings for things like commands typed into the fake shell or malware downloads." },
    { name: "Feed", what: "A small service reads Wazuh with a read-only account, looks up each source's country, and alerts me on Discord. It writes a public copy every minute." },
    { name: "This page", what: "The public copy is country level only and at least 5 minutes old. No IP addresses, usernames, commands, URLs or file hashes leave my network." },
];

/** The parts of the page, for "This page" in the Menu. */
export const sections: [string, string][] = [["The globe", "#top"], ["Where they knock from", "#from"], ["Five doors", "#doors"], ["What they guess", "#guess"], ["What they do inside", "#inside"], ["What I keep", "#kept"]];

if (knocks.snapshot !== day.snapshot) throw new Error("content/busy-knock.json and content/busy-day.json are not from the same moment");
if (knocks.countries.reduce((a, c) => a + (c[2] as number), 0) !== day.attacks) throw new Error("content/busy-knock.json: the countries don't add up to the total");
