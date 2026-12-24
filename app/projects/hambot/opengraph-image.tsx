import { shareCard } from "../og";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "HamBot, a Discord bot for the house";
export default function Image() { return shareCard("hambot"); }
