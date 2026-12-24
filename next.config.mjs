import { execSync } from "node:child_process";

// The time of the commit, not of the build, so that two builds of one commit have the same bytes.
const time = () => { try { return execSync("git log -1 --format=%ct", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "0"; } };

/** @type {import('next').NextConfig} */
const nextConfig = {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
    reactStrictMode: true,
    generateBuildId: async () => "ksw",
    // `KSW_KIT=1` adds /kit/, a page with every shared part on it. It is for the tests and never ships.
    pageExtensions: [...(process.env.KSW_KIT ? ["kit.tsx"] : []), "tsx", "ts"],
    env: { NEXT_PUBLIC_BUILT_AT: process.env.SOURCE_DATE_EPOCH || time() },
};
export default nextConfig;
