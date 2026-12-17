import { absoluteUrl } from "@/lib/seo";
import { allExplores, allWritings } from "content-collections";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["/", "/writing", "/explore", "/work/playgrounds"].map(
    (path) => ({ url: absoluteUrl(path) })
  );
  const writings = allWritings.map((post) => ({
    url: absoluteUrl(`/writing/${post.slug}`),
    lastModified: new Date(post.publishedAt),
  }));
  const explores = allExplores.map((post) => ({
    url: absoluteUrl(`/explore/${post.slug}`),
    lastModified: new Date(post.publishedAt),
  }));

  return [...staticPages, ...writings, ...explores];
}
