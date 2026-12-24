import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Share card (1200x630) for a page: label, title, one line, wordmark. Built at export time.
export const ogSize = { width: 1200, height: 630 };

export function ogCard(label: string, title: string, line?: string) {
    const mark = readFileSync(join(process.cwd(), "lib/fonts/display.ttf"));
    const geist = readFileSync(join(process.cwd(), "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf"));
    const t = title.length > 70 ? title.slice(0, 68) + "…" : title;
    const l = line && line.length > 150 ? line.slice(0, 148) + "…" : line;
    return new ImageResponse(
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#0b0b0b", color: "#f1ede6", fontFamily: "Geist" }}>
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, color: "#f2850d", textTransform: "uppercase" }}>{label}</div>
            <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: t.length > 40 ? 64 : 84, lineHeight: 1.05, letterSpacing: -2 }}>{t}</div>
                {l && <div style={{ marginTop: 28, fontSize: 30, lineHeight: 1.35, color: "#b9b2a8" }}>{l}</div>}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div style={{ display: "flex", fontFamily: "Mark", fontSize: 44 }}>KSW<span style={{ color: "#f2850d" }}>.</span>DEV</div>
                <div style={{ display: "flex", fontSize: 24, color: "#8a847b" }}>Kieran Wittstruck · Rochester, NY</div>
            </div>
        </div>,
        { ...ogSize, fonts: [{ name: "Geist", data: geist, style: "normal" }, { name: "Mark", data: mark, style: "normal" }] },
    );
}
