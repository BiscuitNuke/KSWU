// What search engines read: which addresses exist, when their words last changed, and who the site is about.
// It is all made from the same facts as the pages, so it can't say something that the site doesn't.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { getNow, getWriteups } from "./content";
import { experience, profile, projects, skills } from "./profile";

export const SITE = "https://ksw.dev";
const git = (...args: string[]) => { try { return execFileSync("git", args, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } };
// A copy without the full history ends in commits that seem to have changed every file. A date from one of those is wrong, so there is no date then.
const cut = git("rev-parse", "--git-path", "shallow"), ends = new Set(cut && existsSync(cut) ? readFileSync(cut, "utf8").split("\n") : []);
const when = (...args: string[]) => { const [hash, date] = git("log", "-1", "-s", "--format=%H %cs", ...args).split("\n")[0].split(" "); return date && !ends.has(hash) ? date : undefined; };
/** The day that one of these files last changed. */
export const changed = (...files: string[]) => when("--", ...files);
/** The commit that brought a file, and the day of the last one if there was another after it. Without the full history there is nothing to say.
 *  It is cut from the full hash, as Git makes a short one longer in a copy with more in it, and then two builds would differ. */
export const commits = (file: string) => {
    const all = git("log", "--follow", "--format=%H %cs", "--", file).split("\n").filter(Boolean).map(l => l.split(" ")), first = all.at(-1);
    return first && !ends.has(first[0]) ? { first: first[0].slice(0, 7), edited: all.length > 1 ? all[0][1] : undefined } : undefined;
};
const latest = (...days: (string | undefined)[]) => days.filter(Boolean).sort().at(-1);

/** Each page that a search engine may show. The files are the ones with the words of that page. The ones that a bot fills in each day don't count. */
export const pages: { path: string; changed?: string }[] = [
    { path: "/", changed: changed("app/page.tsx", "lib/home.ts") },
    { path: "/projects/", changed: changed("lib/profile.ts") },
    // Only the part of the file about that project.
    ...projects.map(p => ({ path: `/projects/${p.slug}/`, changed: when("-L", `/slug: "${p.slug}"/,/^    },/:lib/profile.ts`) })),
    { path: "/attacks/", changed: changed("app/attacks/page.tsx", "src/k/knock.js") },
    { path: "/matrix/", changed: changed("app/matrix/page.tsx", "lib/attack.ts") },
    { path: "/detections/", changed: changed("app/detections/page.tsx", "lib/detections.json") },
    { path: "/writeups/", changed: latest(...getWriteups().map(w => w.date)) },
    ...getWriteups().map(w => ({ path: `/writeups/${w.slug}/`, changed: latest(w.date, changed(`content/writeups/${w.slug}.md`)) })),
    { path: "/resume/", changed: changed("app/resume/page.tsx") },
    { path: "/now/", changed: getNow().updated },
    { path: "/contact/", changed: changed("app/contact/page.tsx") },
];

/** Who wrote it, for a page that isn't about him. */
export const author = { "@type": "Person", "@id": SITE + "/#me", name: profile.name, url: SITE + "/" };
const [town, state] = profile.area.split(", ");
/** Home is the page about him, so it has all of it: the site, the page and the person. */
export const home = (description: string) => ({
    "@context": "https://schema.org", "@graph": [
        { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "ksw.dev", alternateName: profile.name, inLanguage: "en", publisher: { "@id": author["@id"] } },
        { "@type": "ProfilePage", "@id": SITE + "/#page", url: SITE + "/", dateModified: pages[0].changed, isPartOf: { "@id": SITE + "/#site" }, mainEntity: { "@id": author["@id"] } },
        {
            ...author, description, jobTitle: experience[0].role, worksFor: { "@type": "Organization", name: experience[0].company },
            affiliation: { "@type": "CollegeOrUniversity", name: "Rochester Institute of Technology", alternateName: "RIT", url: "https://www.rit.edu/" },
            address: { "@type": "PostalAddress", addressLocality: town, addressRegion: state, addressCountry: "US" },
            knowsAbout: ["Cybersecurity", "Homelab", ...skills.map(s => s.name)],
            identifier: { "@type": "PropertyValue", name: "Amateur radio callsign", value: profile.callsign },
            sameAs: [profile.github, profile.linkedin, profile.chipnuke, `https://www.qrz.com/db/${profile.callsign}`],
        },
    ],
});
/** The way from Home to a page inside: trail(["Projects", "/projects/"], ["HamLab", "/projects/hamlab/"]). */
export const trail = (...steps: [name: string, path: string][]) => ({
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [["ksw.dev", "/"], ...steps].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});
