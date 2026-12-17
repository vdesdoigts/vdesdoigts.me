import type { Explore, Writing } from "content-collections";
import type { Metadata } from "next";

export const SITE_URL = "https://vdesdoigts.me";
export const SITE_NAME = "Vincent Desdoigts";
export const SITE_DESCRIPTION =
  "I'm Vincent, a multidisciplinary developer and creative. With strong skills in development and user experience, I love creating user-friendly interfaces.";
export const DEFAULT_SHARE_IMAGE = "/opengraph-image";

export type ContentSection = "writing" | "explore";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

type PageSeo = {
  title: string;
  description: string;
  path: string;
  image?: string;
  publishedTime?: string;
};

export function buildPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_SHARE_IMAGE,
  publishedTime,
}: PageSeo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [image],
      ...(publishedTime
        ? { type: "article", publishedTime }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function buildContentMetadata(
  doc: Writing | Explore,
  section: ContentSection
): Metadata {
  return buildPageMetadata({
    title: doc.title,
    description: doc.summary || SITE_DESCRIPTION,
    path: `/${section}/${doc.slug}`,
    image: doc.image,
    publishedTime: doc.publishedAt,
  });
}

export function buildContentJsonLd(
  doc: Writing | Explore,
  section: ContentSection
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": section === "writing" ? "BlogPosting" : "Article",
    headline: doc.title,
    datePublished: doc.publishedAt,
    dateModified: doc.publishedAt,
    description: doc.summary || SITE_DESCRIPTION,
    image: absoluteUrl(doc.image ?? DEFAULT_SHARE_IMAGE),
    url: absoluteUrl(`/${section}/${doc.slug}`),
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
