import { execSync } from "node:child_process";

// Which commit this copy of the site came from, and when that commit was made. It is the commit's time and not the
// clock's, so two builds of one commit come out the same.
const git = (args: string) => { try { return execSync("git " + args, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } };
export const commit = (process.env.KSW_COMMIT || git("rev-parse HEAD") || process.env.GITHUB_SHA || "0000000").slice(0, 7);
export const built = Number(process.env.SOURCE_DATE_EPOCH || git("log -1 --format=%ct") || 0);
