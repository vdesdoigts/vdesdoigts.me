import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { z } from "zod";

const contentSchema = z.object({
  title: z.string().min(1),
  publishedAt: z.string().min(1),
  summary: z.string(),
  image: z.string().optional(),
});

function defineContentCollection<TName extends string, TTypeName extends string>(
  name: TName,
  typeName: TTypeName,
  directory: string
) {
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
          [rehypeAutolinkHeadings, { properties: { className: ["anchor"] } }],
        ],
      });

      return { ...document, slug: document._meta.path, mdx };
    },
  });
}

const writings = defineContentCollection("writings", "Writing", "content/writing");
const explores = defineContentCollection("explores", "Explore", "content/explore");

export default defineConfig({
  content: [writings, explores],
});
