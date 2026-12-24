// Every page on the site, for the Menu, the search and the sitemap. A new page is one new line here.
export type Entry = { name: string; href: string; note: string; planned?: boolean };
export type Group = { name: string; all?: string; pages: Entry[] };

export const groups: Group[] = [
    {
        name: "Attacks", pages: [
            { name: "Who's knocking", href: "/attacks/", note: "Live hits on my honeypot" },
            { name: "ATT&CK matrix", href: "/matrix/", note: "What gets tried, what stops it" },
            { name: "Detections", href: "/detections/", note: "The rules that catch it", planned: true },
            { name: "Attack history", href: "/attacks/history/", note: "Day by day, week by week", planned: true },
        ],
    },
    {
        name: "Projects", all: "/projects/", pages: [
            { name: "Honeypot SOC", href: "/projects/honeypot/", note: "About 20 fake machines on my home internet" },
            { name: "Raskal", href: "/projects/raskal/", note: "One login for the private stuff" },
            { name: "HamLab", href: "/projects/hamlab/", note: "The rack in my basement" },
            { name: "Raskal AI", href: "/projects/raskalai/", note: "Local models do the work first" },
            { name: "WannaCry", href: "/projects/wannacry/", note: "Taken apart, down to the x86" },
            { name: "HamBot", href: "/projects/hambot/", note: "A Discord bot for the house" },
            { name: "Flight Wall", href: "/projects/flight-wall/", note: "The planes over my house" },
            { name: "RoamArc", href: "/projects/roamarc/", note: "An iPhone app for exploring roads" },
            { name: "Baja", href: "/projects/baja/", note: "A 2005 Subaru, still a project" },
        ],
    },
    {
        name: "Write-ups", all: "/writeups/", pages: [
            { name: "I put a honeypot on the internet", href: "/writeups/honeypot-soc/", note: "And watched who knocked" },
            { name: "One login for everything I run", href: "/writeups/one-login/", note: "And what broke on the way" },
            { name: "Moving ksw.dev onto my own box", href: "/writeups/self-hosting-ksw-dev/", note: "Off Vercel and Cloudflare Pages" },
        ],
    },
    {
        name: "Me", pages: [
            { name: "Resume", href: "/resume/", note: "One page, and it prints" },
            { name: "Now", href: "/now/", note: "What I'm on this month" },
            { name: "Contact", href: "/contact/", note: "My card, and how to reach me" },
            { name: "GitHub", href: "https://github.com/BiscuitNuke", note: "The code" },
            { name: "LinkedIn", href: "https://www.linkedin.com/in/kieranwittstruck/", note: "The other resume" },
            { name: "Chipnuke", href: "https://chipnuke.com", note: "The less serious stuff" },
        ],
    },
];

if (groups.length > 7) throw new Error("The Menu has more than seven groups");
const seen = new Set<string>();
for (const { href } of groups.flatMap(g => g.pages)) {
    if (seen.has(href)) throw new Error(`${href} is in the Menu twice`);
    if (!/^(\/([\w-]+\/)*|https:\/\/.+)$/.test(href)) throw new Error(`${href} is not a path that ends in a slash, or a full address`);
    seen.add(href);
}
