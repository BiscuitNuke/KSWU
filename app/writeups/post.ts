// Turns the HTML of a post into parts, one for each headline, so that each part can have its own ground and its own link.
// The words come out as they went in. A test compares them.

export type Part = { id: string; title: string; heading: string; html: string; broke: boolean };

/** Headlines of the parts where something goes wrong. They get the orange. */
const BROKE = ["What broke", "The cutover"];
/** What the frame of the page already uses. A headline with one of these names would send a link to the wrong place. */
const TAKEN = ["top", "main", "site", "menu", "data", "cli", "cliout", "cmd", "clock", "found", "world", "project", "jack"];

const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const slug = (title: string) => title.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** A block of code gets a button to copy it. The block scrolls, not the page, so a key has to reach it. */
const code = (html: string) => html.replace(/<pre>(<code[^>]*>[\s\S]*?<\/code>)<\/pre>/g, '<div class="code"><pre tabindex="0">$1</pre><button class="cp" type="button">Copy</button></div>');

export function parts(html: string): { lead: string; parts: Part[] } {
    const [lead, ...rest] = html.split(/<h2>([\s\S]*?)<\/h2>/), out: Part[] = [];
    for (let i = 0; i < rest.length; i += 2) {
        const heading = rest[i], title = plain(heading), id = slug(title);
        if (!id || TAKEN.includes(id) || out.some(p => p.id === id)) throw new Error(`The headline "${title}" can't have a link of its own, as #${id} is taken`);
        out.push({ id, title, heading, html: code(rest[i + 1].trim()), broke: BROKE.includes(title) });
    }
    return { lead: code(lead.trim()), parts: out };
}

/** A line of a headline never ends in a lone "I" or "a". */
export const bind = (title: string) => title.replace(/(^| )(I|a) /g, "$1$2\u00a0");

/** The project that each post is about: a slug from lib/profile.ts. */
const about: Record<string, string> = { "honeypot-soc": "honeypot", "one-login": "raskal", "self-hosting-ksw-dev": "raskal" };
export function projectOf(post: string) {
    if (!about[post]) throw new Error(`Which project is ${post} about? Say it in app/writeups/post.ts`);
    return about[post];
}
