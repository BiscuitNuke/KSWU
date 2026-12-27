import { getWriteups } from "../../../lib/content";

export const dynamic = "force-static";

// The full text is in the feed too. A reader shows it outside of this site, so each link gets the full address.
const full = (html: string) => html.replace(/ (href|src)="\//g, ' $1="https://ksw.dev/');
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
    const posts = getWriteups();
    const items = posts.map(p => `    <item>
      <title>${esc(p.title)}</title>
      <link>https://ksw.dev/writeups/${p.slug}/</link>
      <guid isPermaLink="true">https://ksw.dev/writeups/${p.slug}/</guid>
      <pubDate>${new Date(p.date + "T12:00:00Z").toUTCString()}</pubDate>
      <description>${esc(p.summary)}</description>
      <content:encoded>${esc(full(p.html))}</content:encoded>
${p.tags.map(t => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`).join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>ksw.dev writeups</title>
    <link>https://ksw.dev/writeups/</link>
    <atom:link href="https://ksw.dev/writeups/feed.xml" rel="self" type="application/rss+xml" />
    <description>Build logs and the stuff that broke along the way. Kieran Wittstruck.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;
    return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
