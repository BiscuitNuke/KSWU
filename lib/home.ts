// What Home says, apart from the facts in lib/profile.ts.
import { day } from "./day";
import { projects } from "./profile";

export type Kind = "blank" | "cable" | "core" | "dell" | "hl15" | "modem" | "patch" | "pdu" | "switch" | "tiny" | "udm" | "ups";
/** One unit in the rack: the slot it starts in, its height, what it looks like, and what the scan card says. No note means that he never said what it does.
 *  The states of the hosts, the HL15, the UDM and the core come from the feed. Nobody asks the others, so they have none. */
export type Unit = { slot: number; height: number; kind: Kind; name: string; note: string; state: string };
export const rack: Unit[] = [
    { slot: 1, height: 1, kind: "pdu", name: "PDU", note: "", state: "" },
    { slot: 2, height: 2, kind: "modem", name: "Modem", note: "Where the internet shows up", state: "" },
    { slot: 4, height: 1, kind: "udm", name: "UDM Pro Max", note: "The edge for everything", state: "" },
    { slot: 5, height: 1, kind: "cable", name: "Cable manager", note: "Keeps me sane", state: "" },
    { slot: 6, height: 1, kind: "switch", name: "UniFi switch", note: "", state: "" },
    { slot: 7, height: 1, kind: "patch", name: "Patch panel", note: "Every run in the house", state: "" },
    { slot: 8, height: 1, kind: "cable", name: "Brush panel", note: "Cables go in, dust doesn't", state: "" },
    { slot: 9, height: 1, kind: "patch", name: "Patch panel", note: "Every run in the house", state: "" },
    { slot: 10, height: 1, kind: "core", name: "Juniper EX4400", note: "The core switch. Its 24 port lights are 24 hours of attacks. Brighter is more", state: "" },
    { slot: 11, height: 2, kind: "tiny", name: "Lenovo Tiny x4", note: "", state: "" },
    { slot: 15, height: 2, kind: "dell", name: "PowerEdge 1", note: "Runs vCenter. Stands alone", state: "" },
    { slot: 17, height: 2, kind: "dell", name: "PowerEdge 2", note: "HamCluster, with vSphere HA", state: "" },
    { slot: 19, height: 2, kind: "dell", name: "PowerEdge 3", note: "HamCluster, with vSphere HA", state: "" },
    { slot: 21, height: 2, kind: "dell", name: "PowerEdge 4", note: "Stands alone", state: "" },
    { slot: 24, height: 5, kind: "hl15", name: "HL15", note: "TrueNAS. Shared storage over iSCSI", state: "" },
    { slot: 39, height: 4, kind: "blank", name: "Blank panel", note: "", state: "" },
    { slot: 43, height: 2, kind: "ups", name: "UPS 1", note: "CyberPower", state: "" },
    { slot: 45, height: 2, kind: "ups", name: "UPS 2", note: "CyberPower", state: "" },
    { slot: 47, height: 1, kind: "pdu", name: "PDU", note: "", state: "" },
];

/** Slot, then the label beside it. */
export const labels: [number, string][] = [[4, "UDM Pro Max"], [6, "UniFi switch"], [10, "Juniper EX4400"], [17, "PowerEdge x4"], [24, "HL15 storage"], [43, "UPS x2"]];

export type Zone = "internet" | "honeypot" | "servers" | "house" | "site";
export const zones: Record<Zone, string> = {"internet": "the internet", "honeypot": "the honeypot", "servers": "my servers", "house": "the house", "site": "ksw.dev"};
/** The real firewall rules, tested from the box itself. */
export const flows: { source: Zone; target: Zone; open: boolean; why: string }[] = [
    { source: "honeypot", target: "servers", open: true, why: "One port, one address, so Wazuh gets the logs." },
    { source: "honeypot", target: "internet", open: true, why: "Web updates only." },
    { source: "honeypot", target: "internet", open: false, why: "Everything else is dropped, so it can't be much use to anyone." },
    { source: "honeypot", target: "house", open: false, why: "Every other internal address times out." },
    { source: "internet", target: "honeypot", open: true, why: "That's the point. Only the ports I forward." },
    { source: "internet", target: "site", open: true, why: "HTTPS only." },
    { source: "internet", target: "servers", open: false, why: "No direct path, except to Minecraft." },
    { source: "servers", target: "honeypot", open: true, why: "Pulls one sample by hash with a read-only account." },
    { source: "servers", target: "site", open: true, why: "Country, type and time, five minutes late." },
];

/** The six rows on Home. The sentence in each is the hook from lib/profile.ts. The others are in the line under them. A number with `live` comes from the feed when there is one, and from the saved day when there is none. */
export const builds: { slug: string; num: string; label: string; live?: "attacks" | "heard"; proof?: string }[] = [
    { slug: "honeypot", num: day.attacks.toLocaleString("en-US"), live: "attacks", label: "attacks in the last 24 hours", proof: "See the live map" },
    { slug: "raskal", num: "9", label: "VMs on one small box", proof: "The twelve things that broke on the way" },
    { slug: "hamlab", num: "512 GB", label: "RAM across four hosts", proof: "Read the build" },
    { slug: "raskalai", num: "0", label: "frontier calls without my approval", proof: "Read the build" },
    { slug: "hambot", num: "15 min", label: "from push to running", proof: "Read the build" },
    { slug: "flight-wall", num: day.heard.toLocaleString("en-US"), live: "heard", label: "aircraft heard today", proof: "Read the build" },
];

export const school = "RIT Cybersecurity. BS expected May 2027, MS expected December 2027. Security+ CE. FCC General license, K2KSW. Third place, IRSeC 2024. Associate Member Education Chair, Pi Kappa Phi.";

/** The parts of the page, for "This page" in the Menu. */
export const sections: [string, string][] = [["The rack", "#n1"], ["The attacks", "#attack"], ["Pick a zone", "#zones"], ["The box this runs on", "#n2"], ["Stuff I've built", "#work"], ["Proof", "#proof"], ["Where I work", "#jobs"], ["The rest of me", "#me"], ["My card", "#contact"]];
/** The labels on the desk PC, as his drawing had them. */
export const desk: Record<string, [string, string]> = {"roof": ["Roof rad", "fans on top"], "pc1": ["PC 1", "chrome CPU block"], "gpu": ["GPU", "clear block"], "flow": ["Flow meters", "one per loop"], "pc2": ["PC 2", "same case"], "side": ["Side rad", "fan wall"], "res": ["Reservoirs", "pump/res combos"], "floor": ["Floor pass", "two runs down"]};

const fail = (why: string) => { throw new Error("lib/home.ts: " + why); };
for (const b of builds) if (!projects.some(p => p.slug === b.slug)) fail(`${b.slug} is not a project`);
let slot = 0;
for (const u of rack) { if (u.slot < slot) fail(`${u.name} sits on the unit above it`); slot = u.slot + u.height; if (slot > 49) fail(`${u.name} is below the bottom of the rack`); }
for (const [n] of labels) if (!rack.some(u => u.slot === n)) fail(`the label at ${n} has no unit`);
