// The strict policy in nginx covers the finished pages, all of them and only them.
import { existsSync, readFileSync, readdirSync } from "node:fs"; import { done } from "../lib/done.ts"; import { groups } from "../lib/site.ts";
export default async () => {
  const problems = [], conf = readFileSync("deploy/nginx.conf", "utf8"), block = conf.match(/map \$request_uri \$ksw_policy \{([\s\S]*?)\n\}/)[1];
  const rules = [...block.matchAll(/^\s*~(\S+)\s+\$ksw_strict;/gm)].map(m => new RegExp(m[1])), strict = u => rules.some(r => r.test(u));
  for (const p of done) if (!p.endsWith(".html")) for (const u of [p, p + "?x=1", p + "index.html", "/" + p]) if (!strict(u)) problems.push(`${u} is done, but nginx sends it without the policy`);
  for (const p of ["/", ...groups.flatMap(g => [g.all, ...g.pages.filter(p => !p.planned).map(p => p.href)]).filter(u => u?.startsWith("/"))]) if (!done.includes(p) && strict(p)) problems.push(`${p} is not done, but nginx sends the policy, so it would break`);
  if ((conf.match(/location /g) || []).length !== (conf.match(/^\s{8}include \/etc\/nginx\/ksw-headers\.conf;/gm) || []).length + 3) problems.push("a location in nginx.conf doesn't include the headers");   // healthz, /404 and the hidden files don't need them
  if (!/^\s*absolute_redirect off;/m.test(conf)) problems.push("a redirect shows the port of the container");
  // The share pictures of the old pages have an ending now. nginx finds them at their first address too, so it has to know each ending.
  for (const f of existsSync("out") ? readdirSync("out", { recursive: true }) : []) { const end = f.match(/opengraph-image(-\w+)$/)?.[1]; if (end && !conf.includes("${uri}" + end + " ")) { problems.push(`nginx doesn't know the ending ${end} of ${f}`); break; } }
  return problems;
};
