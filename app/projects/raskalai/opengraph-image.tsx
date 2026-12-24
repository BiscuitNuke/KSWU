import { shareCard } from "../og";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Raskal AI, my own AI dev stack";
export default function Image() { return shareCard("raskalai"); }
