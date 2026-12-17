# vdesdoigts.me

Personal portfolio of Vincent Desdoigts, built with Next.js (App Router), Tailwind CSS and Content Collections.

## Commands

```bash
yarn dev        # start the development server
yarn build      # production build
yarn start      # serve the production build
yarn lint       # ESLint
yarn typecheck  # TypeScript
```

Node 20.9 or later is required.

## Content

Articles live in `content/writing` and side projects in `content/explore`, as MDX files. The file name is the URL slug. Each file starts with this frontmatter:

```yaml
title: "Title of the page"
publishedAt: "2024-05-30"
summary: "One sentence used as the meta description"
image: /images/<folder>/og.png # optional share image
```

The components available inside MDX are defined in `components/Mdx.tsx`.

## Media

Images live in `public/images`. Videos are hosted on Vercel Blob and referenced by URL.
