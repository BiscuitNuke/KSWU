/** @type {import('next').NextConfig} */
const nextConfig = {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
    reactStrictMode: true,
    // Shown in the lab strip: when this copy of the site was built.
    env: { NEXT_PUBLIC_BUILT_AT: String(Math.floor(Date.now() / 1000)) },
};
export default nextConfig;
