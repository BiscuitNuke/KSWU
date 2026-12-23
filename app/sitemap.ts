import type { MetadataRoute } from "next";
import { pages, SITE } from "../lib/seo";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap { return pages.map(p => ({ url: SITE + p.path, ...(p.changed && { lastModified: p.changed }) })); }
