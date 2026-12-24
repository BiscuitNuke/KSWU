import trace from "../../../../lib/baja-trace.json";

export const dynamic = "force-static";
/** The lines of my truck, taken from my photo of it. They are a file of their own, as they weigh more than the rest of the page. */
export function GET() {
    return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 880" fill="none" stroke="#f2850d" stroke-linecap="round" stroke-linejoin="round"><path d="${trace.lines.join("")}" stroke-width="2.2"/><path d="${trace.outline}" stroke-width="4"/></svg>`, { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
}
