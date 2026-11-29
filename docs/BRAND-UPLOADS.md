# How to Upload Brand Identity Images on GitHub

This guide explains how to upload images for our four real brand projects (**Tekora**, **Bernie**, **AshandBill**, and **Puresprout**) directly on GitHub so they appear on the Iséoluwa website automatically with **zero code changes**.

---

## 1. Folders and Exact File Names

Each brand has its own folder inside `public/media/brands/`. Name each image with the **lowercase brand slug followed immediately by a number** (`1`, `2`, `3`, `4`, `5`, and so on):

| # | Brand | Folder on GitHub | Exact file names to upload |
|---|---|---|---|
| 1 | **Tekora** *(Featured on Home)* | `public/media/brands/tekora/` | `tekora1.png`, `tekora2.png`, `tekora3.png`, `tekora4.png`, `tekora5.png` |
| 2 | **Bernie** | `public/media/brands/bernie/` | `bernie1.png`, `bernie2.png`, `bernie3.png`, `bernie4.png`, `bernie5.png` |
| 3 | **AshandBill** | `public/media/brands/ashandbill/` | `ashandbill1.png`, `ashandbill2.png`, `ashandbill3.png`, `ashandbill4.png`, `ashandbill5.png` |
| 4 | **Puresprout** | `public/media/brands/puresprout/` | `puresprout1.png`, `puresprout2.png`, `puresprout3.png`, `puresprout4.png`, `puresprout5.png` |

> **Important:** Image `1` (for example, `tekora1.png`) is always the **cover image**. It is used on the project card, the Work swipe selector preview, the project scroll frame, the case study hero, the Home page featured work section, the Services page preview, and the social sharing image. Images `2` onwards fill the case study gallery in numeric order at their natural proportions (never cropped).

---

## 2. Step-by-Step: Uploading on GitHub

1. Open the repository on GitHub (`https://github.com/Richard-Senpai/Iseoluwa`).
2. Click into `public` → `media` → `brands` → `<brand>` (for example, `public/media/brands/tekora/`).
3. In the top-right corner of the file list, click **Add file** → **Upload files**.
4. Drag and drop your named images (for example, `tekora1.png` through `tekora5.png`) into the upload box.
5. Scroll to the bottom and click **Commit changes**.
6. **That's it!** Vercel detects the commit, runs `pnpm brands:index` automatically during the build, and your new brand images go live within a few minutes.

---

## 3. Image Tips & Rules

- **Supported file formats:** `.png`, `.jpg`, `.jpeg`, `.webp`, or `.avif` (uppercase or lowercase extensions such as `.PNG` or `.JPG` also work).
- **Recommended dimensions:** Up to **2400 px** wide (avoid uploading raw files wider than 3000 px).
- **Recommended file size:** Under **3 MB** per image so pages load quickly on mobile.
- **Keep the name pattern exact:** Do not add spaces, underscores, or hyphens between the brand name and the number (use `tekora1.png`, **not** `Tekora 1.png` or `tekora_1.png`).
- **Adding more (or fewer) than 5 images:** You can upload anywhere from **1 to 12 images** per brand (`tekora1.png` up to `tekora12.png`). The site sorts them in numeric order (`1, 2, 3, ..., 10, 11, 12`) automatically, and even works if there is a gap in numbering.
- **Before you upload:** Any brand without uploaded images yet displays a clean typographic block on its card and hides the case study gallery automatically.

### Helpful Terminal Commands (Optional, for local checks)
- `pnpm brands:index` — Scans all four brand folders and updates `content/generated/brand-media.json` (also runs automatically before `pnpm dev` and `pnpm build`).
- `pnpm brands:check` — Checks all four folders and prints friendly warnings if any image is over 3 MB, wider than 3000 px, or misnamed (for example, suggesting `tekora1.png` if it spots `Tekora 1.png`).

---

## 4. How to Fill In Optional Brand Details Later

All brand text and optional metadata live in one file: [`src/content/brands.ts`](../src/content/brands.ts).

Each brand entry has `TODO` comments for optional fields that stay hidden on the website until you fill them in:
- `summary`: Short overview paragraph shown on the card and case study (defaults to `"Brand identity for [Name]."`).
- `tags`: Service tags shown on the card and case study (defaults to `['BRAND IDENTITY']`).
- `industry`: e.g. `'Technology'` or `'Consumer Goods'` (hidden while empty `''`).
- `year`: e.g. `'2025'` or `'2026'` (hidden while empty `''`).
- `role`: e.g. `'Brand Strategy & Visual Identity'` (hidden while empty `''`).
- `deliverables`: e.g. `['Logo System', 'Brand Guidelines', 'Packaging']` (hidden while empty `[]`).
- `colors`: e.g. `['#0A0A0A', '#F5F5F3', '#0B4D34']` (renders colour swatches on the case study when filled; hidden while empty `[]`).
- `heroFocus`: Controls how the 16:9 cover frame crops image 1 (defaults to `'center'`; you can set `'top'`, `'50% 35%'`, etc.).
