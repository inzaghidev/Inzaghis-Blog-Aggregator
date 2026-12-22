import type { MetadataRoute } from "next";
import { getSitemapArticles } from "@/lib/blogger/service";

export const revalidate = 28800;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const articles = await getSitemapArticles();
  return [
    { url: base, lastModified: new Date() },
    { url: `${base}/about`, lastModified: new Date() },
    { url: `${base}/articles`, lastModified: new Date() },
    { url: `${base}/blog-lists`, lastModified: new Date() },
    { url: `${base}/blogs`, lastModified: new Date() },
    { url: `${base}/microblogs`, lastModified: new Date() },
    { url: `${base}/privacy`, lastModified: new Date() },
    { url: `${base}/disclaimer`, lastModified: new Date() },
    ...articles.map((a) => ({
      url: `${base}${a.url}`,
      lastModified: new Date(a.updated || a.published),
    })),
  ];
}
