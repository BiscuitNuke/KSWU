import { ogCard, ogSize } from "../../lib/og";

export const dynamic = "force-static";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "The detection rules I write for my homelab";

export default function Image() {
    return ogCard("Detection rules", "What trips the alarm.", "The rules I write for my own Wazuh: what each one catches, what it misses, and if it passed its tests.");
}
