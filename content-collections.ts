import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { Element, Root } from "hast";
import { imageSizeFromFile } from "image-size/fromFile";
import path from "node:path";
import { visit } from "unist-util-visit";
import { z } from "zod";

const contentSchema = z.object({
  title: z.string().min(1),
  publishedAt: z.string().min(1),
  summary: z.string(),
  image: z.string().optional(),
  content: z.string(),
});

// prose resets the margins of a figure's children, which would collapse code blocks
function rehypeCodeFigureToDiv() {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      if ("data-rehype-pretty-code-figure" in node.properties) {
        node.tagName = "div";
      }
    });
  };
}

function rehypeLocalImageSize() {
  return async (tree: Root) => {
    const images: Element[] = [];

    visit(tree, "element", (node) => {
      if (node.tagName === "img") {
        images.push(node);
      }
    });

    await Promise.all(
      images.map(async (image) => {
        const { src } = image.properties;

        if (typeof src !== "string" || !src.startsWith("/")) {
          return;
        }

        const { width, height } = await imageSizeFromFile(
          path.join(process.cwd(), "public", src)
        );
        image.properties.width = width;
        image.properties.height = height;
      })
    );
  };
}

function defineContentCollection<
  TName extends string,
  TTypeName extends string
>(name: TName, typeName: TTypeName, directory: string) {
  return defineCollection({
    name,
    typeName,
    directory,
    include: "*.mdx",
    schema: contentSchema,
    transform: async (document, context) => {
      const mdx = await compileMDX(context, document, {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug,
          [
            rehypePrettyCode,
            { theme: "one-dark-pro", keepBackground: false, grid: false },
          ],
          rehypeCodeFigureToDiv,
          rehypeLocalImageSize,
          [rehypeAutolinkHeadings, { properties: { className: ["anchor"] } }],
        ],
      });

      return { ...document, slug: document._meta.path, mdx };
    },
  });
}

const writings = defineContentCollection(
  "writings",
  "Writing",
  "content/writing"
);
const explores = defineContentCollection(
  "explores",
  "Explore",
  "content/explore"
);

export default defineConfig({
  content: [writings, explores],
});
