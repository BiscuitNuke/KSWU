import type { Metadata, Viewport } from "next";
import { card, feed } from "./ui/meta";

const description = "Cybersecurity BS/MS at RIT. I build networks, run a homelab with my own SSO, and work on keeping it all secure. Looking for infrastructure, security engineering, and IR work.";

export const metadata: Metadata = {
    metadataBase: new URL("https://ksw.dev"),
    title: { default: "Kieran Wittstruck | ksw.dev", template: "%s | ksw.dev" },
    description,
    // The link preview. Discord, iMessage, Slack, and LinkedIn all read these.
    openGraph: {
        title: "Kieran Wittstruck",
        description,
        url: "https://ksw.dev",
        siteName: "ksw.dev",
        type: "website",
        images: [{ ...card, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: "Kieran Wittstruck", description, images: [card.url] },
    robots: { index: true, follow: true },
    alternates: { types: feed },
    icons: {
        icon: [
            { url: "/favicon.ico", sizes: "any" },
            { url: "/favicon.svg", type: "image/svg+xml" },
            { url: "/icon.png", type: "image/png", sizes: "512x512" },
        ],
        apple: "/apple-icon.png",
    },
};

// Discord uses this for the color bar on the embed.
export const viewport: Viewport = { themeColor: "#f2850d" };

// Nothing else goes in here. The old pages bring their own frame from app/(old)/layout.tsx,
// and the new ones from app/ui/frame.tsx, so neither pays for the other.
export default function RootLayout({ children }: { children: React.ReactNode }) {
    return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
