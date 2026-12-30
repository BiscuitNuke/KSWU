import { ogCard, ogSize } from "../../../lib/og";

export const dynamic = "force-static";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "My homelab on the MITRE ATT&CK matrix";

export default function Image() {
    return ogCard("MITRE ATT&CK", "What they try. What stops it.", "Real attacks on my honeypot, what catches them, and the parts of my setup that stop them.");
}
