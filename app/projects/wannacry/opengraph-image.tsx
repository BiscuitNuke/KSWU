import { shareCard } from "../og";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "WannaCry, reverse engineered";
export default function Image() { return shareCard("wannacry"); }
