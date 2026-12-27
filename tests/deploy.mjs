// The strict policy in nginx covers everything, and each page of the Menu is one that the build knows.
import { existsSync, readFileSync, readdirSync } from "node:fs"; import { done } from "../lib/done.ts"; import { groups } from "../lib/site.ts";
export default async () => {
  const problems = [], conf = readFileSync("deploy/nginx.conf", "utf8");
  const policy = conf.match(/map "" \$ksw_policy \{\s*default "([^"]+)";\s*\}/)?.[1] ?? "";
  for (const need of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "require-trusted-types-for 'script'"]) if (!policy.includes(need)) problems.push(`the policy in nginx has no ${need}`);
  if (/unsafe-/.test(policy)) problems.push("the policy in nginx allows something unsafe"); if (/set \$ksw_policy/.test(conf)) problems.push("a place in nginx.conf changes the policy");
  for (const p of groups.flatMap(g => [g.all, ...g.pages.filter(p => !p.planned).map(p => p.href)]).filter(u => u?.startsWith("/"))) if (!done.includes(p)) problems.push(`${p} is in the Menu and not in lib/done.ts`);
  if ((conf.match(/location /g) || []).length !== (conf.match(/^\s{8}include \/etc\/nginx\/ksw-headers\.conf;/gm) || []).length + 3) problems.push("a location in nginx.conf doesn't include the headers");   // healthz, /404 and the hidden files don't need them
  if (!/^\s*absolute_redirect off;/m.test(conf)) problems.push("a redirect shows the port of the container");
  // The share pictures have an ending now. nginx finds them at their first address too, so it has to know each ending.
  for (const f of existsSync("out") ? readdirSync("out", { recursive: true }) : []) { const end = f.match(/opengraph-image(-\w+)$/)?.[1]; if (end && !conf.includes("${uri}" + end + " ")) { problems.push(`nginx doesn't know the ending ${end} of ${f}`); break; } }
  return problems;
};
