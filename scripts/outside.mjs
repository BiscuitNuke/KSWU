// Looks at the live site from outside, once a day: the pages load, the headers are there, the feed is fresh and the certificate has time left.
import tls from "node:tls";

const HOST = "ksw.dev", SITE = `https://${HOST}`, problems = [];
const get = u => fetch(SITE + u, { signal: AbortSignal.timeout(20000), redirect: "manual" });
const pages = ["/", "/projects/", "/projects/hamlab/", "/attacks/", "/matrix/", "/detections/", "/writeups/", "/now/", "/resume/", "/contact/", "/writeups/feed.xml", "/pgp.asc", "/.well-known/security.txt"];

for (const p of pages) try {
    const r = await get(p);
    if (r.status !== 200) problems.push(`${p} answers ${r.status}`);
    for (const h of ["x-content-type-options", "referrer-policy", "strict-transport-security"]) if (!r.headers.get(h)) problems.push(`${p} has no ${h} header`);
} catch (e) { problems.push(`${p} doesn't load: ${e.message}`); }

try { if ((await get("/no-such-page/")).status !== 404) problems.push("a wrong address doesn't answer 404"); } catch { /* already in the list */ }
for (const [u, key] of [["/live.json", "updated"], ["/attacks.json", "generated"]]) try {
    const d = await (await get(u)).json(), minutes = Math.round((Date.now() / 1000 - d[key]) / 60);
    if (!(minutes < 30)) problems.push(`${u} is ${minutes} minutes old`);
} catch (e) { problems.push(`${u} can't be read: ${e.message}`); }
// The tests of my detection rules run once a day. Without KSWU_DETECT_URL there is no file, and that is fine.
try {
    const r = await get("/detections.json"), t = r.status === 200 ? (await r.json()).last_run?.t : null, hours = Math.round((Date.now() / 1000 - t) / 3600);
    if (t && hours > 48) problems.push(`the detection rules were last tested ${hours} hours ago`);
} catch (e) { problems.push(`/detections.json can't be read: ${e.message}`); }
try {
    const text = await (await get("/.well-known/security.txt")).text(), ends = Date.parse(text.match(/^Expires: *(.+)$/m)?.[1]);
    if (!(ends - Date.now() > 30 * 864e5)) problems.push("security.txt runs out in less than 30 days");
} catch { /* already in the list */ }

await new Promise(ok => {
    const s = tls.connect({ host: HOST, port: 443, servername: HOST }, () => { const days = Math.floor((Date.parse(s.getPeerCertificate().valid_to) - Date.now()) / 864e5); if (days < 14) problems.push(`the certificate has ${days} days left`); s.end(); ok(); });
    s.on("error", e => { problems.push(`no TLS: ${e.message}`); ok(); });
});
problems.forEach(p => console.log("     " + p));
console.log(problems.length ? `FAIL outside: ${problems.length}` : "ok   outside");
process.exitCode = problems.length ? 1 : 0;
