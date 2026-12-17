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
