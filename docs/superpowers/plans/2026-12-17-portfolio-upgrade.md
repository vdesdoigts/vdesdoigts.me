# Mise à jour du portfolio — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remettre vdesdoigts.me sur un socle à jour (Next 16, React 19, Content Collections), puis corriger SEO, performance et dette de code, sans aucun changement visible pour le visiteur.

**Architecture:** On remplace d'abord Contentlayer par Content Collections en restant sur Next 13.3, ce qui garde le build au vert, puis on monte Next et React. Les correctifs SEO s'appuient sur un seul module partagé, `lib/seo.ts`. Le dépôt n'a pas de tests et le design n'en ajoute pas : chaque tâche se vérifie par `yarn build`, le typage, le lint, des requêtes `curl` sur le build de production et une comparaison de captures d'écran.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript strict, Tailwind 3, Content Collections + MDX, zod, yarn 1, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-17-portfolio-upgrade-design.md`

## Global Constraints

- Aucune URL ne change : `/`, `/writing`, `/writing/<slug>`, `/explore`, `/explore/<slug>`, `/work/playgrounds`.
- Aucune différence visible de rendu ou de comportement (survol des aperçus, carrousel Sorarium, texte animé, recherche ⌘K).
- Domaine : `https://vdesdoigts.me`. Les URLs Vercel Blob (`annl25wby5ov7nyc.public.blob.vercel-storage.com`) ne changent pas.
- Les fichiers `content/**/*.mdx` ne sont pas modifiés.
- Tailwind reste en 3.x. Swiper, `react-type-animation`, `react-hover-video-player` et luxon ne sont pas remplacés.
- yarn 1 (le `yarn.lock` existant). Node ≥ 20.9.
- Code : pas de `any`, zod aux frontières, pas de commentaires superflus, pas de code mort, pas de fichier d'index de réexport.
- Commits au format Conventional Commits, en anglais. Rien n'est poussé ni fusionné sans l'accord de Vincent.
- Chaque tâche se termine avec `yarn build`, `yarn typecheck` et `yarn lint` au vert.

## Review Focus

1. **Slug inconnu** (`/writing/nope`, `/explore/nope`) : réponse 404, pas une page vide ni une erreur 500. Vérifié en tâche 4.
2. **Contenu sans résumé** (`genshin-impact-companion.mdx` a `summary: ""`) : le build passe et la description de la page retombe sur celle du site. Vérifié en tâches 1 et 4.
3. **Contenu sans `image`** : l'image de partage est l'image par défaut du site, jamais une URL `/api/og`. Vérifié en tâche 4.
4. **Vidéo absente de Vercel Blob** : le fichier local correspondant n'est pas supprimé. Vérifié en tâche 6.
5. **Largeur mobile** (390 px) : aucune page ne déborde horizontalement après la montée de version. Vérifié en tâches 2 et 8.

## Structure des fichiers

| Fichier | Rôle |
| --- | --- |
| `content-collections.ts` (créé) | Définition des collections `writings` et `explores`, schéma zod, compilation MDX |
| `next.config.mjs` (remplace `next.config.js`) | Configuration Next, enveloppée par Content Collections |
| `eslint.config.mjs` (remplace `.eslintrc.json`) | Configuration ESLint à plat |
| `lib/seo.ts` (créé) | Constantes du site, URL absolues, métadonnées et JSON-LD des contenus |
| `components/JsonLd.tsx` (créé) | Balise `<script type="application/ld+json">` |
| `app/opengraph-image.tsx`, `app/sitemap.ts`, `app/robots.ts` (créés) | Image de partage par défaut, sitemap, robots |
| `components/Mdx.tsx` | Rendu MDX avec Content Collections |
| `contentlayer.config.js`, `public/site.webmanifest`, `components/Searchbar.tsx` | Supprimés |

---

### Task 0 : Branche et mesure de référence

**Files:**
- Modify: `.git/info/exclude` (ajouter `.upgrade-check/`)
- Create (non versionné) : `.upgrade-check/before/`

- [ ] **Step 1 : Créer la branche et commiter les documents**

```bash
git switch -c chore/portfolio-upgrade
git add docs/superpowers
git commit -m "docs: add portfolio upgrade design and plan"
```

- [ ] **Step 2 : Construire l'ancien socle**

Run: `yarn install --frozen-lockfile && yarn build && yarn start`
Si le build échoue sous Node 24, utiliser `https://vdesdoigts.me` comme source des mesures « avant » et le noter dans `.upgrade-check/before/SOURCE.txt`.

- [ ] **Step 3 : Captures d'écran de référence**

Pour chacune des 9 routes (`/`, `/writing`, les 2 articles, `/explore`, les 3 pages explore, `/work/playgrounds`), en 390×844 et 1440×900 :

```bash
npx playwright install chromium
npx playwright screenshot --full-page --viewport-size=390,844 <url> .upgrade-check/before/<route>-mobile.png
```

Expected : 18 fichiers PNG dans `.upgrade-check/before/`.

- [ ] **Step 4 : Lighthouse de référence**

Sur `/`, `/writing/20240530-what-i-learned-helping-20-minutes-adapt-to-digital-journalism` et `/work/playgrounds` :

```bash
npx lighthouse <url> --form-factor=mobile --output=json --output-path=.upgrade-check/before/<route>.json --chrome-flags="--headless"
```

Expected : 3 fichiers JSON. Noter performance, SEO, LCP, CLS et poids total de chaque page dans `.upgrade-check/before/SUMMARY.md`.

---

### Task 1 : Contentlayer → Content Collections (sur Next 13.3)

**Files:**
- Create: `content-collections.ts`, `next.config.mjs`
- Delete: `contentlayer.config.js`, `next.config.js`
- Modify: `package.json`, `tsconfig.json`, `.gitignore`, `components/Mdx.tsx`, `app/page.tsx`, `app/writing/page.tsx`, `app/writing/[slug]/page.tsx`, `app/explore/[slug]/page.tsx`, `components/Writing.tsx`, `components/WritingListing.tsx`, `components/searchbar/SearchDialog.tsx`, `components/searchbar/SearchResults.tsx`, `components/searchbar/useAutocomplete.ts`
- Delete: `components/Searchbar.tsx` (doublon non importé qui référence Contentlayer ; vérifier par `grep -rn "components/Searchbar\"" app components`)

**Interfaces:**
- Produces : module `content-collections` exportant `allWritings: Writing[]`, `allExplores: Explore[]` et les types `Writing`, `Explore`. Chaque document a `title: string`, `publishedAt: string`, `summary: string`, `image?: string`, `slug: string` (nom de fichier sans extension, sans préfixe de section) et `mdx: string` (code MDX compilé).
- Produces : `Mdx({ code }: { code: string })` dans `components/Mdx.tsx`, inchangé pour les appelants.

- [ ] **Step 1 : Installer et désinstaller**

```bash
yarn remove contentlayer next-contentlayer
yarn add @content-collections/core @content-collections/next @content-collections/mdx zod
yarn add rehype-pretty-code@latest rehype-slug@latest rehype-autolink-headings@latest remark-gfm@latest shiki@latest
```

- [ ] **Step 2 : Écrire `content-collections.ts`**

Deux collections, en suivant la documentation de la version installée :
- `writings` : `directory: "content/writing"`, `include: "*.mdx"`.
- `explores` : `directory: "content/explore"`, `include: "*.mdx"`.
- Schéma zod commun : `title` et `publishedAt` en `z.string().min(1)`, `summary` en `z.string()` (la chaîne vide est acceptée), `image` en `z.string().optional()`.
- `transform` : ajoute `slug` (`document._meta.path`) et `mdx` (`compileMDX` avec `remarkGfm`, `rehypeSlug`, `rehypePrettyCode` thème `one-dark-pro`, `rehypeAutolinkHeadings` avec `properties.className: ["anchor"]`).
- Les rappels `onVisitLine`, `onVisitHighlightedLine` et `onVisitHighlightedWord` ne sont repris que si la version installée de `rehype-pretty-code` les accepte encore.

- [ ] **Step 3 : Brancher la configuration**

- `next.config.mjs` : `export default withContentCollections(nextConfig)`, en gardant `experimental.appDir` pour l'instant.
- `tsconfig.json` : remplacer l'alias `contentlayer/generated` par `"content-collections": ["./.content-collections/generated"]` et retirer `.contentlayer/generated` de `include`.
- `.gitignore` : remplacer `.contentlayer` par `.content-collections`.
- `package.json` : ajouter le script `"typecheck": "tsc --noEmit"`.

- [ ] **Step 4 : Adapter les consommateurs**

- Tous les imports `contentlayer/generated` deviennent `content-collections`.
- `components/Mdx.tsx` : rendre avec `MDXContent` de `@content-collections/mdx/react`, mêmes `components`.
- Pages `[slug]` : chercher par `post.slug === params.slug`, passer `post.mdx` à `Mdx`. `generateStaticParams` renvoie `{ slug: post.slug }`.
- `components/WritingListing.tsx` : `href={`/writing/${post.slug}`}`.

- [ ] **Step 5 : Vérifier**

Run: `yarn build && yarn typecheck`
Expected : build réussi ; la sortie liste `/writing/[slug]` avec ses 2 chemins et `/explore/[slug]` avec ses 3 chemins en pages statiques.

Run: `yarn start`, puis `curl -s -o /dev/null -w "%{http_code}\n"` sur les 9 routes.
Expected : `200` neuf fois.

Run: `grep -rn "contentlayer" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.json" --include="*.mjs" . --exclude-dir=node_modules --exclude-dir=.next`
Expected : aucun résultat.

Contrôle visuel : ouvrir `/explore/sorarium` (4 blocs de code) et un article, comparer aux captures de référence.

- [ ] **Step 6 : Commit**

```bash
git add -A
git commit -m "refactor(content): replace contentlayer with content-collections"
```

---

### Task 2 : Next 16 et React 19

**Files:**
- Create: `eslint.config.mjs`
- Delete: `.eslintrc.json`
- Modify: `package.json`, `next.config.mjs`, `tsconfig.json`, `app/writing/[slug]/page.tsx`, `app/explore/[slug]/page.tsx`, `components/searchbar/SearchDialog.tsx`, `components/searchbar/useSearchProps.ts`, `components/searchbar/Search.tsx`, `components/previews/Sorarium.tsx`

**Interfaces:**
- Produces : pages dynamiques typées `{ params: Promise<{ slug: string }> }`.

- [ ] **Step 1 : Monter les paquets**

```bash
yarn add next@latest react@latest react-dom@latest @vercel/analytics@latest @headlessui/react@latest swiper@latest tailwindcss@^3 postcss@latest autoprefixer@latest
yarn add -D typescript@latest @types/react@latest @types/react-dom@latest @types/node@latest eslint@latest eslint-config-next@latest @tailwindcss/typography@latest prettier-plugin-tailwindcss@latest
```

Pour `react-hover-video-player` et `react-type-animation` : monter à la dernière version. yarn 1 n'empêche pas l'installation si leur dépendance déclarée s'arrête à React 18 ; dans ce cas, garder le paquet, vérifier son fonctionnement à l'étape 5 et **s'arrêter pour le signaler** s'il ne fonctionne pas.

- [ ] **Step 2 : Configuration**

- `next.config.mjs` : retirer `experimental.appDir`.
- `package.json` : `"lint": "eslint ."`, `"engines": { "node": ">=20.9" }`.
- `eslint.config.mjs` : configuration à plat fondée sur `eslint-config-next/core-web-vitals`, en ignorant `.next`, `.content-collections` et `.upgrade-check`.
- `tsconfig.json` : appliquer ce que `next build` demande ou réécrit (`target`, `moduleResolution: "bundler"`, `jsx`).

- [ ] **Step 3 : Adapter le code à Next 16 et React 19**

- Pages `[slug]` : `params: Promise<{ slug: string }>`, attendu dans la page et dans `generateMetadata`. Plus aucun `any` dans ces deux fichiers.
- `useRef` exige une valeur initiale : `useRef<HTMLButtonElement>(null)`, `useRef<HTMLFormElement>(null)`, etc.
- Headless UI 2 dans `SearchDialog.tsx` : `Transition`, `TransitionChild`, `Dialog`, `DialogPanel` en imports nommés ; mêmes classes de transition, même fermeture, même raccourci ⌘K.
- Swiper : `EffectCards` s'importe depuis `swiper/modules`.

- [ ] **Step 4 : Vérifier le build**

Run: `yarn build && yarn typecheck && yarn lint`
Expected : trois commandes sans erreur.

- [ ] **Step 5 : Vérifier le rendu**

Run: `yarn start`, refaire les 18 captures dans `.upgrade-check/after-core/` et les comparer une à une aux captures de référence.
Expected : pas de différence de mise en page. En 390 px, `document.documentElement.scrollWidth <= 390` sur chaque route.

Contrôle manuel sur `/` et `/writing` : survol de l'aperçu The Journey (la vidéo démarre), survol de Sorarium (les cartes défilent), texte animé des clients, ⌘K ouvre la recherche, saisir « Toy » affiche un résultat, Échap ferme.

- [ ] **Step 6 : Commit**

```bash
git add -A
git commit -m "chore(deps): upgrade to next 16 and react 19"
```

---

### Task 3 : SEO du site (métadonnées racine, image de partage, sitemap, robots)

**Files:**
- Create: `lib/seo.ts`, `app/opengraph-image.tsx`, `app/sitemap.ts`, `app/robots.ts`, `components/JsonLd.tsx`
- Delete: `public/site.webmanifest`
- Modify: `app/layout.tsx`, `app/page.tsx`, `app/writing/page.tsx`, `app/explore/page.tsx`

**Interfaces:**
- Produces, dans `lib/seo.ts` :
  - `SITE_URL = "https://vdesdoigts.me"`, `SITE_NAME = "Vincent Desdoigts"`, `SITE_DESCRIPTION` (la description actuelle de `app/layout.tsx`, mot pour mot).
  - `absoluteUrl(path: string): string`
  - `type ContentSection = "writing" | "explore"`
- Produces : `JsonLd({ data }: { data: Record<string, unknown> })` dans `components/JsonLd.tsx`. Il sérialise avec `JSON.stringify(data).replace(/</g, "\\u003c")`.

- [ ] **Step 1 : `lib/seo.ts` et métadonnées racine**

Dans `app/layout.tsx`, `metadata: Metadata` avec :
- `metadataBase: new URL(SITE_URL)`
- `title: { default: SITE_NAME, template: "%s — Vincent Desdoigts" }`
- `description: SITE_DESCRIPTION`
- `openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: "/" }`
- `twitter: { card: "summary_large_image" }`
- `alternates: { canonical: "/" }`

`/writing` et `/explore` reçoivent `alternates.canonical` (`/writing`, `/explore`).

- [ ] **Step 2 : Image de partage par défaut**

`app/opengraph-image.tsx` avec `ImageResponse` de `next/og` : `size = { width: 1200, height: 630 }`, `contentType = "image/png"`, `alt = "Vincent Desdoigts"`. Fond `#FFF9F9`, « Vincent Desdoigts » en Roboto Slab 700, `SITE_DESCRIPTION` en dessous en Roboto 300, filet ou accent `#4701FF`. Les polices sont chargées dans le fichier (Google Fonts au build).

- [ ] **Step 3 : Sitemap, robots, JSON-LD de l'accueil**

- `app/sitemap.ts` : `/`, `/writing`, `/explore`, `/work/playgrounds`, puis chaque article et chaque page explore avec `lastModified: new Date(publishedAt)`.
- `app/robots.ts` : `rules: { userAgent: "*", allow: "/" }`, `sitemap: absoluteUrl("/sitemap.xml")`.
- `app/page.tsx` : deux `JsonLd`, `WebSite` (`name`, `url`) et `Person` (`name: "Vincent Desdoigts"`, `url`, `jobTitle: "Developer"`, `worksFor` Premier Octet avec `https://premieroctet.com`, `sameAs` : `https://github.com/vdesdoigts/` et `https://twitter.com/vdesdoigts`).
- Supprimer `public/site.webmanifest`.

- [ ] **Step 4 : Vérifier**

Run: `yarn build && yarn typecheck && yarn lint`, puis `yarn start` et :

```bash
curl -s localhost:3000/robots.txt
curl -s localhost:3000/sitemap.xml | grep -c "<loc>"
curl -s localhost:3000/ | grep -oE '<link rel="canonical"[^>]*>|<meta property="og:(image|url|title)"[^>]*>|application/ld\+json'
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" localhost:3000/opengraph-image
```

Expected : `robots.txt` contient `Sitemap: https://vdesdoigts.me/sitemap.xml` ; `9` balises `<loc>` ; la page d'accueil a une canonique `https://vdesdoigts.me`, un `og:image` absolu et deux blocs JSON-LD ; `200 image/png`.

Ouvrir l'image générée et vérifier qu'elle est lisible.

- [ ] **Step 5 : Commit**

```bash
git add -A
git commit -m "feat(seo): add root metadata, default og image, sitemap and robots"
```

---

### Task 4 : SEO des contenus (articles, explore, playgrounds)

**Files:**
- Modify: `lib/seo.ts`, `app/writing/[slug]/page.tsx`, `app/explore/[slug]/page.tsx`, `app/work/playgrounds/page.tsx`, `components/WritingListing.tsx`, `components/Work.tsx`, `components/QuickAccess.tsx`

**Interfaces:**
- Consumes : `SITE_URL`, `SITE_NAME`, `SITE_DESCRIPTION`, `absoluteUrl`, `ContentSection`, `JsonLd` (tâche 3) ; `Writing`, `Explore` (tâche 1).
- Produces, dans `lib/seo.ts` :
  - `buildContentMetadata(doc: Writing | Explore, section: ContentSection): Metadata`
  - `buildContentJsonLd(doc: Writing | Explore, section: ContentSection): Record<string, unknown>`

- [ ] **Step 1 : `buildContentMetadata`**

Renvoie `title`, `description` (`doc.summary`, ou `SITE_DESCRIPTION` si vide), `alternates.canonical` (`/${section}/${doc.slug}`), `openGraph` (`type: "article"`, `publishedTime`, `url`, `title`, `description`) et `twitter` (`summary_large_image`). `openGraph.images` et `twitter.images` ne sont renseignés que si `doc.image` existe ; sinon Next applique l'image par défaut de la tâche 3. Plus aucune mention de `/api/og`.

- [ ] **Step 2 : `buildContentJsonLd`**

`@type` vaut `BlogPosting` pour `writing` et `Article` pour `explore`. Champs : `headline`, `datePublished`, `dateModified` (même valeur), `description`, `image` (absolue, ou `absoluteUrl("/opengraph-image")`), `url` (`absoluteUrl(`/${section}/${doc.slug}`)`), `author` (`Person`, `Vincent Desdoigts`, `url: SITE_URL`).

- [ ] **Step 3 : Brancher les pages**

- Les deux pages `[slug]` : `export const dynamicParams = false`, `generateMetadata` délègue à `buildContentMetadata`, un `JsonLd` remplace le bloc commenté.
- `app/work/playgrounds/page.tsx` : `metadata` avec `title: "Playgrounds, find players and courts"`, `description` égale au premier paragraphe de la page, `alternates.canonical: "/work/playgrounds"`, image de partage `/images/playgrounds/playgrounds-app.png`.
- `components/WritingListing.tsx` : `dateTime={post.publishedAt}`.
- `components/Work.tsx` et `components/QuickAccess.tsx` : les liens internes (`/work/playgrounds`, `/explore/genshin-impact-companion`) passent par `next/link`, mêmes classes.

- [ ] **Step 4 : Vérifier**

Run: `yarn build && yarn typecheck && yarn lint`, puis `yarn start` et :

```bash
curl -s -o /dev/null -w "%{http_code}\n" localhost:3000/writing/nope
curl -s -o /dev/null -w "%{http_code}\n" localhost:3000/explore/nope
curl -s localhost:3000/explore/genshin-impact-companion | grep -oE '<meta name="description"[^>]*>'
curl -s localhost:3000/writing/20230502-about-toy-lovers | grep -oE '<meta property="og:image"[^>]*>|"@type":"BlogPosting"|<link rel="canonical"[^>]*>'
curl -s localhost:3000/ | grep -oE 'dateTime="[^"]*"'
grep -rn "api/og" app components lib
```

Expected : `404`, `404` ; la description de la page Genshin est `SITE_DESCRIPTION` ; l'article Toy Lovers a `og:image` égal à `https://vdesdoigts.me/images/toy-lovers/og.png`, `BlogPosting` et la canonique `https://vdesdoigts.me/writing/20230502-about-toy-lovers` ; les `dateTime` valent `2024-05-30` et `2023-05-02` ; aucun résultat pour `api/og`.

Contrôle « contenu sans image » : retirer temporairement la ligne `image:` d'un fichier MDX, reconstruire, vérifier que `og:image` pointe vers `/opengraph-image`, puis `git checkout content/`.

- [ ] **Step 5 : Commit**

```bash
git add -A
git commit -m "feat(seo): add content metadata, json-ld and static params"
```

---

### Task 5 : Performance du code (polices, images, vidéos)

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css`, `components/Hello.tsx`, `components/Mdx.tsx`, `app/work/playgrounds/page.tsx`, `components/previews/*.tsx`

- [ ] **Step 1 : Polices**

- Roboto : `weight: ["300", "400", "500", "700"]` (le 100 n'est utilisé nulle part). Roboto Slab : `weight: ["400", "700"]`. Les deux en `display: "swap"`.
- On garde des graisses statiques : une police variable rendrait le 600 différemment d'aujourd'hui.
- `app/globals.css` : supprimer le bloc `@layer base` qui pose `font-display` sur `html` et `body`.

- [ ] **Step 2 : Images**

- Chargement prioritaire uniquement sur l'avatar (`components/Hello.tsx`, retirer aussi `loading="eager"`, redondant) et sur `playgrounds-app.png`. Utiliser la prop que Next 16 documente pour cela (`preload` si `priority` est dépréciée). Retirer `priority` des 11 autres images.
- `sizes` :
  - avatar : `(min-width: 1280px) 50vw, (min-width: 1024px) 75vw, 100vw`
  - aperçus des cartes (`components/previews/*`) : `(min-width: 1024px) 33vw, 100vw`
  - grilles de `/work/playgrounds` : `(min-width: 1024px) 333px, (min-width: 768px) 50vw, 100vw`
  - `playgrounds-app.png` : `(min-width: 1000px) 968px, 100vw`
- `components/Mdx.tsx` : ajouter une entrée `img` aux composants MDX qui rend un `<img>` avec `loading="lazy"` et `decoding="async"`, mêmes attributs par ailleurs.

- [ ] **Step 3 : Vidéos et iframe**

- `Video` dans `components/Mdx.tsx` : `preload="metadata"`.
- `VimeoEmbed` : `loading="lazy"` et `title="Vimeo video"`.

- [ ] **Step 4 : Vérifier**

Run: `yarn build && yarn typecheck && yarn lint`, puis `yarn start` et :

```bash
curl -s localhost:3000/ | grep -c 'rel="preload" as="image"'
curl -s localhost:3000/work/playgrounds | grep -c 'rel="preload" as="image"'
```

Expected : `1` et `1`.

Comparer les captures de `/`, d'un article et de `/work/playgrounds` aux captures de référence : même rendu typographique.

- [ ] **Step 5 : Commit**

```bash
git add -A
git commit -m "perf: trim fonts, fix image priority and sizes, lazy-load media"
```

---

### Task 6 : Aperçus vidéo et suppression des vidéos locales

**Files:**
- Create: `public/images/the-journey/journey-preview-poster.jpg`, `public/images/genshin/genshin-preview-poster.jpg`
- Modify: `components/previews/Journey.tsx`, `components/previews/Genshin.tsx`
- Delete (sous condition) : `public/images/sorarium/front.mp4`, `public/images/sorarium/back.mp4`, `public/images/the-journey/journey-demo.mp4`, `public/images/the-journey/journey-preview.mp4`, `public/images/genshin/genshin-preview.mp4`
- Ne pas toucher : `public/images/genshin/kazuha-animated.mp4`, `.gitattributes`

- [ ] **Step 1 : Extraire les deux images fixes**

```bash
ffmpeg -i public/images/the-journey/journey-preview.mp4 -frames:v 1 -q:v 3 public/images/the-journey/journey-preview-poster.jpg
ffmpeg -i public/images/genshin/genshin-preview.mp4 -frames:v 1 -q:v 3 public/images/genshin/genshin-preview-poster.jpg
```

Expected : deux JPEG de moins de 150 Ko. Si `ffmpeg` est absent : `brew install ffmpeg`.

- [ ] **Step 2 : Ne rien télécharger avant le survol**

Dans `Journey.tsx` et `Genshin.tsx`, passer à `HoverVideoPlayer` : `preload="none"` et `pausedOverlay` contenant l'image fixe via `next/image` (`alt=""`, mêmes classes de cadrage que la vidéo). L'aspect au repos doit être identique à la capture de référence.

- [ ] **Step 3 : Vérifier chaque vidéo sur Blob avant suppression**

Pour chacun des 5 fichiers, comparer la taille locale et la taille distante :

```bash
stat -f%z public/images/sorarium/front.mp4
curl -sI https://annl25wby5ov7nyc.public.blob.vercel-storage.com/front.mp4 | grep -iE "^HTTP|content-length"
```

Expected : `HTTP/2 200` et la même taille en octets. **Un fichier dont l'URL ne répond pas 200 n'est pas supprimé** et est signalé dans le rapport final. Une taille différente avec un statut 200 (réencodage) est signalée aussi, et le fichier local est conservé.

- [ ] **Step 4 : Supprimer les fichiers vérifiés**

`git rm` sur les seuls fichiers validés à l'étape 3. Pas de réécriture d'historique.

- [ ] **Step 5 : Vérifier**

Run: `yarn build`, `yarn start`. Charger `/` avec l'onglet réseau ouvert.
Expected : aucune requête `.mp4` avant le survol ; au survol de The Journey la vidéo démarre ; `/explore/sorarium` et `/explore/the-journey` lisent leurs vidéos.

Run: `du -sh public`
Expected : environ 470 Mo de moins qu'avant la tâche.

- [ ] **Step 6 : Commit**

```bash
git add -A
git commit -m "perf(media): add hover preview posters and drop local videos served from blob"
```

---

### Task 7 : Recompression des images sources

**Files:**
- Modify: les images de `public/` de plus de 300 Ko (18 fichiers environ, dont `interface-library.png` à 4 Mo)

- [ ] **Step 1 : Recompresser**

Script jetable hors dépôt (dans `.upgrade-check/`), avec `sharp` :
- PNG : `png({ palette: true, quality: 90, effort: 10 })`. Si l'image a des dégradés visibles qui se dégradent en palette, la repasser en `png({ compressionLevel: 9 })` sans palette.
- JPEG : `jpeg({ quality: 82, mozjpeg: true })`.
- Mêmes dimensions, même nom, même format. Ne remplacer le fichier que si le gain dépasse 10 %.
- Afficher pour chaque fichier la taille avant et après.

- [ ] **Step 2 : Vérifier**

Ouvrir côte à côte l'original (`git show HEAD:<chemin>`) et le résultat pour : `assets/avatar-color.png`, `interface-library.png`, `playgrounds/illu-06.png`, `sorarium/sorarium-white-bg.png`, et les 5 `og.png`.
Expected : pas d'artefact visible, transparence intacte. Tout fichier douteux est restauré par `git checkout`.

Run: `yarn build`, puis comparer les captures de `/` et `/work/playgrounds` aux captures de référence.

- [ ] **Step 3 : Commit**

```bash
git add public
git commit -m "perf(images): recompress oversized source images"
```

---

### Task 8 : Ménage et vérification finale

**Files:**
- Modify: `components/searchbar/*`, `components/ShowItem.tsx`, `components/Work.tsx`, `components/Mdx.tsx`, `components/Footer.tsx`, `components/Hello.tsx`, `components/ExploreListing.tsx`, `components/previews/*.tsx`, `app/work/playgrounds/page.tsx`, `app/writing/[slug]/page.tsx`, `app/explore/[slug]/page.tsx`, `package.json`, `README.md`

- [ ] **Step 1 : Code mort**

- `components/searchbar/SearchDialog.tsx` : retirer le `console.log`.
- Supprimer les exports jamais importés (vérifier chacun par `grep`) : `MobileSearch` dans `Search.tsx`, et dans `useAutocomplete.ts` les états `results` et `open` s'ils ne servent pas.
- Supprimer tout code commenté : bloc `LinksBox` de la page Playgrounds, imports `getTweets`, props `color` commentées de `Work.tsx`.
- `components/ShowItem.tsx` : retirer la prop `color` et écrire `group-hover:text-primary-500` en clair.

- [ ] **Step 2 : Types**

Remplacer chaque `any` et chaque `@ts-ignore` de `components/` et `app/` par un vrai type. Le `@ts-ignore` sur l'import de `react-hover-video-player` ne reste que si le paquet n'a réellement pas de types, avec une ligne de commentaire qui le dit.

Run: `grep -rnE ": any|<any>|@ts-ignore" app components lib`
Expected : aucun résultat, hors l'exception ci-dessus.

- [ ] **Step 3 : Accessibilité et liens**

- `Sorarium.tsx` : `alt` = `LeBron James Sorare card`, `Jaylen Brown Sorare card`, `Joel Embiid Sorare card`.
- `Playgrounds.tsx` : fond `alt=""`, icône `alt="Playgrounds app icon"`.
- Cadres de navigateur (`Genshin.tsx`, `Journey.tsx`, `ToyLovers.tsx`) et fonds décoratifs : `alt=""`.
- Les 12 liens `target="_blank"` sans `rel` reçoivent `rel="noopener noreferrer"`.

Run: `grep -rn 'target="_blank"' app components | grep -v noopener`
Expected : aucun résultat.

- [ ] **Step 4 : `package.json` et README**

- `name: "vdesdoigts.me"`.
- En `devDependencies` : `typescript`, `eslint`, `eslint-config-next`, `@types/*`, `tailwindcss`, `postcss`, `autoprefixer`.
- `README.md` : remplacer le texte de `create-next-app` par trois courtes sections : commandes (`yarn dev`, `yarn build`, `yarn lint`, `yarn typecheck`), contenu (`content/writing`, `content/explore`, frontmatter attendu), médias (images dans `public/images`, vidéos sur Vercel Blob).

- [ ] **Step 5 : Vérification finale**

Run: `yarn install --frozen-lockfile && yarn build && yarn typecheck && yarn lint`
Expected : tout au vert.

Run: `yarn start`, refaire les 18 captures dans `.upgrade-check/after/` et les 3 Lighthouse.
Expected : captures identiques à la référence, hors texte animé ; aucun débordement horizontal en 390 px ; scores Lighthouse performance et SEO supérieurs ou égaux à la référence.

Contrôle manuel complet : survol des aperçus, carrousel Sorarium, texte animé, recherche ⌘K, vidéos des articles, 404 sur slug inconnu, `/sitemap.xml`, `/robots.txt`.

- [ ] **Step 6 : Commit et rapport**

```bash
git add -A
git commit -m "chore: remove dead code, fix types, alts and link rels"
```

Rapport à Vincent : tableau Lighthouse avant/après, poids de `public/` avant/après, fichiers conservés par précaution, tout écart visuel constaté. Ne pas pousser : demander son accord pour ouvrir la PR et obtenir le déploiement de prévisualisation Vercel.
