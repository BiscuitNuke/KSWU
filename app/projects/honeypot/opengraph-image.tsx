import { shareCard } from "../og";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Honeypot SOC, about 20 fake machines on my home internet";
export default function Image() { return shareCard("honeypot"); }
