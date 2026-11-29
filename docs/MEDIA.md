# Iséoluwa Website — Media Assets, Real Brands, Websites & Concept Projects Guide

This document lists every media pipeline and asset folder in `public/media/brands/<slug>/`, `public/media/projects/<slug>/`, `public/media/concepts/<slug>/`, and `public/media/team/`, its license/source, and step-by-step instructions for uploading brand images or regenerating website and concept assets.

---

## 1. Real Brand Projects (`public/media/brands/<slug>/` & `pnpm brands:index`)

The **Branding** category contains four real brand identity projects (`kind: "real"`), defined in `src/content/brands.ts`. Images are uploaded directly on GitHub into each brand's folder and indexed automatically before `pnpm dev` and `pnpm build` via `scripts/index-brand-images.mjs` (using `sharp`), which writes `content/generated/brand-media.json` and `src/content/generated/brand-media.json`.

See [`docs/BRAND-UPLOADS.md`](./BRAND-UPLOADS.md) for the step-by-step non-technical GitHub upload guide.

| # | Brand | Slug | Upload Folder | Expected Files (1 to 12) | Cover Image |
|---|---|---|---|---|---|
| 1 | **Tekora** *(Featured on Home)* | `tekora` | `public/media/brands/tekora/` | `tekora1.png` .. `tekora5.png` | `tekora1.png` |
| 2 | **Bernie** | `bernie` | `public/media/brands/bernie/` | `bernie1.png` .. `bernie5.png` | `bernie1.png` |
| 3 | **AshandBill** | `ashandbill` | `public/media/brands/ashandbill/` | `ashandbill1.png` .. `ashandbill5.png` | `ashandbill1.png` |
| 4 | **Puresprout** | `puresprout` | `public/media/brands/puresprout/` | `puresprout1.png` .. `puresprout5.png` | `puresprout1.png` |

- **Pattern:** `<slug><number>.<png|jpg|jpeg|webp|avif>` (case-insensitive, numbers `1` through `12`, sorted numerically).
- **Before upload:** If a brand folder has 0 matching images, cards and preview frames automatically render a clean typographic block (`<Brand name>` in Display L on `--surface` with mono tags) and the case study omits the gallery section cleanly.
- **After upload:** Image 1 is used as the cover (`object-fit: cover` with `heroFocus` in 16:9 frames), and images 2+ fill the case study gallery at their **natural aspect ratio, never cropped** (wide > 1.3 full-width; tall/square paired two-up or offset).

---

## 2. Real Websites & Sample Layouts (`pnpm sites:capture` & `pnpm sites:export`)

The **Websites** category (`src/content/projects.ts`) contains 4 real websites built by Iséoluwa (`kind: "real"`) and 2 clearly labelled sample layouts (`kind: "sample"`):

| # | Slug | Title | URL | Kind | Capture & Export Status |
|---|---|---|---|---|---|
| 1 | `icestein-grillz` | **Icestein Grillz** *(Featured)* | `https://www.icesteinjewelers.com/` | `real` | Live desktop & mobile screenshots captured (`assets/originals/sites/icestein-grillz/`); exported to `public/media/projects/icestein-grillz/{hero,gallery-1,gallery-2}.webp` |
| 2 | `crtx-nutrition` | **CRTX Nutrition** | `https://crtxnutrition.com/` | `real` | Live desktop & mobile screenshots captured (`assets/originals/sites/crtx-nutrition/`); exported to `public/media/projects/crtx-nutrition/{hero,gallery-1,gallery-2}.webp` |
| 3 | `alberto-watch` | **Alberto Watch Company** | `https://alberto-watch-iota.vercel.app/` | `real` | Live desktop & mobile screenshots captured (`assets/originals/sites/alberto-watch/`); exported to `public/media/projects/alberto-watch/{hero,gallery-1,gallery-2}.webp` |
| 4 | `richard-portfolio` | **Richard: Web Designer & Developer** | `https://senpaididit.vercel.app/` | `real` | Live desktop & mobile screenshots captured (`assets/originals/sites/richard-portfolio/`); exported to `public/media/projects/richard-portfolio/{hero,gallery-1,gallery-2}.webp` |
| 5 | `sample-wine-vineyard` | **Wine and vineyard website** | ThemeForest preview (`61415625`) | `sample` | Clearly labelled `SAMPLE LAYOUT` (`noindex`, excluded from `sitemap.xml` and JSON-LD, no external live link) |
| 6 | `sample-fashion-store` | **Fashion store website** | ThemeForest preview (`38493181`) | `sample` | Clearly labelled `SAMPLE LAYOUT` (`noindex`, excluded from `sitemap.xml` and JSON-LD, no external live link) |

### Commands
```bash
# 1. Capture live desktop (1440x900 @2x) and mobile (390x844 @2x) screenshots into assets/originals/sites/<slug>/:
pnpm sites:capture

# Skip sites that already have all 5 PNGs in assets/originals/sites/<slug>/:
pnpm sites:capture -- --skip-existing

# 2. Compose and export 16:9 hero.webp (2400x1350, <= 300 KB), 4:5 gallery-1.webp (1600x2000, <= 250 KB),
#    and 16:9 gallery-2.webp (2400x1350, <= 250 KB) into public/media/projects/<slug>/:
pnpm sites:export
```

---

## 3. Marketing Concept Project Media (`public/media/concepts/<slug>/` & `pnpm concepts:export`)

The 4 **Marketing** concept projects (`fresh-basket`, `pulse-fitness`, `studio-rue`, `brightpath-academy`) are composed at the dev-only route `/dev/concepts` (`src/app/dev/concepts/page.tsx`) using `<SocialGrid />` (`src/features/concepts/SocialGrid.tsx`).

| Category | Slug | Project | Files Generated | Studio / Editorial Reference & License |
|---|---|---|---|---|
| **Marketing** | `fresh-basket` | **Fresh Basket** *(Featured)* | `hero.webp` (`2400×1350`), `gallery-01.webp` (`2400×1350`), `gallery-02.webp` (`1600×2000`), `loop.webm` | Original studio campaign composition (`<SocialGrid />`). Optional produce photo search: `https://unsplash.com/s/photos/organic-produce-basket` (Unsplash License) |
| **Marketing** | `pulse-fitness` | **Pulse Fitness** | `hero.webp` (`2400×1350`), `gallery-01.webp` (`2400×1350`), `gallery-02.webp` (`1600×2000`) | Original studio campaign composition (`<SocialGrid />`). Optional studio photo search: `https://unsplash.com/s/photos/strength-training-studio` (Unsplash License) |
| **Marketing** | `studio-rue` | **Studio Rue** | `hero.webp` (`2400×1350`), `gallery-01.webp` (`2400×1350`), `gallery-02.webp` (`1600×2000`) | Original studio campaign composition (`<SocialGrid />`). Optional lookbook photo search: `https://unsplash.com/s/photos/linen-fashion-lookbook` (Unsplash License) |
| **Marketing** | `brightpath-academy` | **BrightPath Academy** | `hero.webp` (`2400×1350`), `gallery-01.webp` (`2400×1350`), `gallery-02.webp` (`1600×2000`) | Original studio campaign composition (`<SocialGrid />`). Optional cohort photo search: `https://unsplash.com/s/photos/software-engineering-student` (Unsplash License) |

---

## 4. Team Portraits (`public/media/team/` & `pnpm team:images`)

Original team portraits are stored in `assets/originals/team/` (outside `public/`, so they are never served raw) and processed into `public/media/team/` via `pnpm team:images` (`scripts/team-images.mjs` using `sharp`):

| # | Member | Role | Original File (`assets/originals/team/`) | Optimised Output (`public/media/team/`) | Focal Point | Status |
|---|---|---|---|---|---|---|
| 1 | **Ojedayo Richard Iseoluwa** | Founder | `iseoluwa-portrait.png` | `iseoluwa-portrait.{webp,avif}`, `-800.{webp,avif}`, `-1600.{webp,avif}` | `{ x: 0.5, y: 0.42 }` | Found & processed |
| 2 | **Daniel Oshinaike** | Co-Founder | `daniel-portrait.png` | `daniel-portrait.{webp,avif}`, `-800.{webp,avif}`, `-1600.{webp,avif}` | `{ x: 0.5, y: 0.48 }` | Found & processed |
| 3 | **Abdulmaleek Asimiyu** | Developer | `maleek-portrait.png` | `maleek-portrait.{webp,avif}`, `-800.{webp,avif}`, `-1600.{webp,avif}` | `{ x: 0.48, y: 0.44 }` | Found & processed |
| 4 | **Jessica Omotayo** | Marketer and Social Media Manager | `jessica-portrait.png` | `jessica-portrait.{webp,avif}`, `-800.{webp,avif}`, `-1600.{webp,avif}` | `{ x: 0.5, y: 0.38 }` | Found & processed |

---

## 5. Archived Originals (`assets/originals/`)

- `assets/originals/name-section-source.mp4`: Original owner video file preserved untouched in `assets/originals/` and never served from `public/`.
