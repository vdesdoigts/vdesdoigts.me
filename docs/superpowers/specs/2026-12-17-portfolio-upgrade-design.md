# Mise à jour du portfolio vdesdoigts.me

Date : 17 décembre 2026

## Intention

Le portfolio n'a presque pas bougé techniquement depuis 2023. L'objectif est une remise à niveau : repartir sur un socle à jour, puis corriger les manques de SEO et de performance relevés à la lecture du code. Ce n'est pas une refonte : le visiteur ne doit voir aucune différence, sinon un site plus rapide et mieux référencé.

## Objectifs

1. Passer à la dernière version stable de Next.js et à React 19, en remplaçant Contentlayer.
2. Combler les manques SEO (métadonnées, sitemap, robots, données structurées, pages pré-générées).
3. Réduire le poids de chargement (polices, images, vidéos).
4. Nettoyer le dépôt (fichiers lourds inutiles, code mort, petits défauts d'accessibilité).

## Hors périmètre

- Tailwind 4 (on reste sur la dernière 3.x).
- Remplacer Swiper, `react-type-animation`, `react-hover-video-player` ou luxon par autre chose. Ils sont seulement montés à une version compatible si nécessaire.
- Tout changement de design, de mise en page, de textes ou de contenu des articles.
- Améliorer la recherche de la page `/writing` : elle doit fonctionner comme aujourd'hui, pas mieux.
- Ajouter des services (Speed Insights, autre outil d'analyse), des tests automatisés ou une CI.

## Ce qui ferait de ce travail un échec

- Une URL existante qui change ou renvoie une 404 : `/`, `/writing`, `/writing/<slug>`, `/explore`, `/explore/<slug>`, `/work/playgrounds`.
- Une différence visible de rendu ou de comportement (animations au survol, carrousel Sorarium, texte animé des clients, recherche ⌘K).
- Une vidéo ou une image qui ne s'affiche plus.

## Contraintes

- Hébergement Vercel, domaine `https://vdesdoigts.me`. Les vidéos sont servies depuis Vercel Blob (`annl25wby5ov7nyc.public.blob.vercel-storage.com`) ; ces URLs ne changent pas.
- Gestionnaire de paquets : yarn (le `yarn.lock` existant). Node 24 en local ; Next 16 exige Node ≥ 20.9.
- Les fichiers `content/**/*.mdx` gardent leur frontmatter (`title`, `publishedAt`, `summary`, `image`) et leurs composants (`Inner`, `LargeInner`, `ImageGrid`, `Image`, `Video`, `VimeoEmbed`, `LinksBox`, `FolderGrid`, `MainLink`, `Info`, `Box`).
- Conventions de code de l'organisation : pas de `any`, validation zod aux frontières, pas de commentaires superflus, pas de code mort, commits au format Conventional Commits.
- Le dépôt n'a aucun test. La vérification repose sur le build, le typage, le lint et une comparaison visuelle avant/après.

## Approches envisagées

- **A. Correctifs sur place** : rester sur Next 13.3 et Contentlayer, ne corriger que le SEO, la performance et le ménage. Rapide, mais le socle reste sans correctifs de sécurité et la prochaine mise à jour sera plus dure.
- **B. Montée de version, puis correctifs** : nouveau socle d'abord, correctifs ensuite. Plus de travail et une vérification page par page, mais une base saine.
- **C. B plus la modernisation des dépendances secondaires** (Tailwind 4, remplacement de Swiper, etc.) : bundle un peu plus léger, mais risque de régressions visuelles pour un gain modeste.

**Choix de Vincent : B.** A laisse le vrai problème en place ; C peut se faire plus tard, pièce par pièce.

## Conception

Les décisions techniques ci-dessous sont les miennes (Vincent a choisi l'approche, pas le détail), sauf mention contraire.

### 1. Socle

État au 17 décembre 2026 : Next 16.5.3, React 19.3.1.

- **Next 13.3.0 → dernière 16.x, React 18.2 → 19.x**, avec `eslint-config-next` et les types assortis.
  - Retirer `experimental.appDir` de `next.config.js`.
  - `params` devient asynchrone dans les pages et dans `generateMetadata` : le typer et l'attendre (ce qui supprime les `any` actuels).
  - `next lint` n'existe plus : passer à la configuration ESLint à plat et à un script `lint` qui appelle `eslint` directement.
  - Ajuster `tsconfig.json` à ce que Next 16 attend (`target`, `moduleResolution`).
- **Contentlayer → Content Collections** (`@content-collections/core`, `/next`, `/mdx`).
  - Pourquoi pas le fork `contentlayer2` : sa dernière publication date de mai 2025, il ne suit pas Next 16. Content Collections est actif (publication de décembre 2026) et déclare Next 16 en dépendance.
  - Deux collections, `writing` et `explore`, avec le même schéma zod (`title`, `publishedAt`, `summary` requis ; `image` optionnel).
  - Même chaîne MDX : `remark-gfm`, `rehype-slug`, `rehype-pretty-code` (thème `one-dark-pro`), `rehype-autolink-headings` (classe `anchor`), montés à des versions compatibles.
  - Le champ `slug` devient le nom de fichier seul (`sorarium`, pas `explore/sorarium`). Les liens des listes sont construits avec le préfixe de la section. Les champs calculés `tweetIds` et `structuredData` disparaissent (le premier est inutilisé, le second est remplacé au point 2).
  - Supprimer `contentlayer.config.js`, l'alias `contentlayer/generated` et l'entrée `.contentlayer` du `.gitignore` ; ignorer le dossier généré par Content Collections.
- **Dépendances clientes** : monter seulement ce que React 19 impose. `@headlessui/react` 1.x ne prend pas React 19 en charge : passer à 2.x et adapter la boîte de dialogue de recherche à comportement identique. Pour `swiper`, `react-hover-video-player` et `react-type-animation`, monter à la première version compatible et adapter les imports.
- Tailwind : dernière 3.x, configuration inchangée.

### 2. SEO

- **Métadonnées racine** dans `app/layout.tsx` : `metadataBase` à `https://vdesdoigts.me`, gabarit de titre `%s — Vincent Desdoigts`, Open Graph et carte Twitter par défaut (`summary_large_image`).
- **Image de partage par défaut** : `app/opengraph-image.tsx`, générée avec `next/og`, 1200 × 630, fond `#FFF9F9`, nom en Roboto Slab, phrase d'accroche, couleur d'accent `#4701FF`. Elle sert pour l'accueil et pour tout contenu sans `image`. La référence à `/api/og`, qui n'existe pas, disparaît.
- **URL canonique** (`alternates.canonical`) sur chaque page.
- **`app/sitemap.ts`** : les six types de routes, avec `lastModified` tiré de `publishedAt` pour les articles. **`app/robots.ts`** : tout autoriser, pointer vers le sitemap.
- **Pré-génération** : `generateStaticParams` renvoie le slug nu et `dynamicParams = false`, pour que les articles soient générés au build et que les slugs inconnus donnent une vraie 404.
- **Données structurées** (JSON-LD) : `Person` et `WebSite` sur l'accueil ; `BlogPosting` sur les articles de `/writing` ; `Article` sur les pages de `/explore`. Les URLs sont construites depuis la route réelle.
- **Métadonnées manquantes** : `/work/playgrounds` reçoit titre, description et image de partage (`/images/playgrounds/playgrounds-app.png` à défaut de mieux).
- **Petites corrections** : l'attribut `dateTime` des listes d'articles est codé en dur (`2023-03-30`) et doit valoir la date de l'article ; le lien interne vers `/work/playgrounds` passe par `next/link`.
- **`public/site.webmanifest`** : supprimé. Il n'est lié nulle part et référence des icônes absentes.

### 3. Performance

- **Mesure de référence** : avant toute modification, lancer Lighthouse (mobile) sur `/`, un article et `/work/playgrounds` en build de production local, et garder les chiffres. Refaire la mesure à la fin et rapporter les deux.
- **Polices** : ne charger que les graisses réellement utilisées dans les classes Tailwind, ou la version variable de Roboto et Roboto Slab si `next/font` la propose. Passer `display` à `swap`. Retirer de `globals.css` les règles `font-display` posées sur `html` et `body`, qui n'ont aucun effet.
- **Images** :
  - `priority` uniquement sur l'image principale de chaque page (l'avatar sur l'accueil, la première image sur `/work/playgrounds`). Le retirer partout ailleurs, y compris sur les cartes Sorarium.
  - Ajouter un attribut `sizes` cohérent avec la grille aux images affichées en colonnes.
  - Recompresser les sources de `public/` de plus de 300 Ko environ, sans perte visible et sans changer de nom ni de dimensions affichées. Les images `og.png` restent en PNG ou JPEG.
- **Vidéos et intégrations** : le composant `Video` des articles passe en `preload="metadata"` ; les aperçus au survol ne téléchargent rien avant l'interaction ; l'iframe Vimeo reçoit `loading="lazy"` et un `title`.
- **Vidéos locales** : `public/` contient environ 470 Mo de fichiers `.mp4` (Git LFS) que plus rien ne référence. Pour chaque fichier, vérifier que l'URL Blob correspondante répond, puis le supprimer du dépôt :
  - `sorarium/front.mp4`, `sorarium/back.mp4`
  - `the-journey/journey-demo.mp4`, `the-journey/journey-preview.mp4`
  - `genshin/genshin-preview.mp4`
  - `genshin/kazuha-animated.mp4` n'est référencé nulle part et n'a pas d'équivalent connu sur Blob : il reste en place.

### 4. Ménage

- Supprimer `components/Searchbar.tsx` (doublon de `components/searchbar/`, contient un `console.log`) après avoir vérifié qu'il n'est importé nulle part. Même traitement pour tout export inutilisé rencontré.
- Supprimer le code commenté (blocs JSON-LD, bloc `LinksBox` de la page Playgrounds, import `getTweets`, props `color` commentées).
- `ShowItem` : la prop `color` n'est jamais passée et sert à fabriquer un nom de classe Tailwind dynamique, que Tailwind ne peut pas détecter. La retirer et écrire la classe en clair.
- Remplacer les `any` par de vrais types dans les fichiers touchés.
- Accessibilité : les textes alternatifs « Coucou » deviennent le nom du joueur ; les images purement décoratives reçoivent `alt=""` ; tous les liens `target="_blank"` reçoivent `rel="noopener noreferrer"`.
- `package.json` : nom `vdesdoigts.me` au lieu de `my-project` ; outils de build et types en `devDependencies`.
- `README.md` : remplacer le texte par défaut de `create-next-app` par quelques lignes exactes (commandes, où vit le contenu, où sont hébergées les vidéos).

### Déroulé et vérification

- Travail sur une branche dédiée, en commits séparés dans cet ordre : socle, SEO, performance, ménage. Chaque commit laisse `yarn build`, le typage et le lint au vert.
- Avant de commencer : captures d'écran de chaque route en largeur mobile et bureau sur le site actuel. Après le socle, puis à la fin : mêmes captures, comparées une à une.
- Vérifications manuelles à la fin : survol des aperçus vidéo, carrousel Sorarium, texte animé, recherche ⌘K, lecture des vidéos d'articles, 404 sur un slug inconnu, contenu de `/sitemap.xml` et `/robots.txt`, balises de partage de chaque type de page.
- Rien n'est poussé ni fusionné sans l'accord de Vincent. Un déploiement de prévisualisation Vercel sert de dernière vérification avant la mise en production.

### Précisions issues de la relecture

Ces points sont mes décisions, prises après la relecture du document.

- **Aperçus au survol (Journey, Genshin)** : au repos, la carte montre aujourd'hui la première image de la vidéo. Pour ne rien télécharger avant le survol sans changer l'apparence, extraire cette première image de chaque `.mp4` local avant sa suppression et l'afficher comme image fixe. Cela ajoute deux petites images dans `public/`.
- **Suppression des vidéos** : un commit ordinaire, sans réécriture de l'historique Git ni de LFS. La règle LFS de `.gitattributes` reste, puisque `kazuha-animated.mp4` reste.
- **Images non référencées** : onze images de `public/` ne sont utilisées nulle part (dont le dossier `20230501-handpicked-links-01/`, `sorarium-bg.png`, `og-white.png`, `assets/avatar.png`). Elles restent en place ; celles de plus de 300 Ko sont recompressées comme les autres.
- **Textes non fournis** : l'accroche de l'image de partage reprend la description actuelle du site ; le titre et la description de `/work/playgrounds` reprennent le titre et le premier paragraphe de la page.
- **Résumé vide** : l'article Genshin a `summary: ""`. Le schéma accepte la chaîne vide et la description retombe alors sur celle du site.
- **Mesure de référence** : si l'ancien socle ne se construit pas sous Node 24, les captures et les chiffres « avant » sont pris sur le site en ligne, et le rapport final le précise.
- **Version de Node** : la déclarer dans `engines.node` de `package.json`, pour que le déploiement Vercel utilise une version acceptée par Next 16.
- **Recherche** : le comportement à conserver est un filtre sur les titres, sensible à la casse, avec des résultats non cliquables.

## Laissé au constructeur

- Les versions exactes de chaque paquet et l'ordre des montées intermédiaires.
- Le détail de l'adaptation à Headless UI 2 et aux nouvelles versions des plugins rehype.
- La liste précise des graisses de police à garder et les valeurs de `sizes`.
- L'outil et les réglages de recompression des images.
- La mise en page exacte de l'image de partage par défaut, dans le cadre décrit.
