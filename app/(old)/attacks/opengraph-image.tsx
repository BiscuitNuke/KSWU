import { ogCard, ogSize } from "../../../lib/og";

export const dynamic = "force-static";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "Live honeypot attack map";

export default function Image() {
    return ogCard("Live · honeypot", "Who's knocking.", "Real attacks on my home honeypot, drawn from the attacker's country to Rochester. Country level, a few minutes behind.");
}
