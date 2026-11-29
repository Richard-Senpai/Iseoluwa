import brandMediaManifest from '@/content/generated/brand-media.json';
import type {
  GalleryBlockLayout,
  ProjectItem,
  ProjectMediaSlot,
} from '@/types/work';

export type BrandSlug = 'tekora' | 'bernie' | 'ashandbill' | 'puresprout';

export interface IndexedBrandImage {
  number: number;
  filename: string;
  src: string;
  width: number;
  height: number;
  aspectRatio: number;
  blurDataURL: string;
}

export interface IndexedBrandRecord {
  slug: string;
  count: number;
  images: IndexedBrandImage[];
}

export interface BrandDefinition {
  slug: BrandSlug;
  name: string;
  tags: string[];
  summary: string;
  /** Optional industry — hidden on the page until filled */
  industry?: string;
  /** Optional year — hidden on the page until filled */
  year?: string;
  /** Optional studio role — hidden on the page until filled */
  role?: string;
  /** Optional deliverables list — hidden on the page until filled */
  deliverables?: string[];
  /** Optional hex colour swatches — hidden on the page until filled */
  colors?: string[];
  /** Optional CSS object-position for cover image crops (default: "center") */
  heroFocus?: string;
  /** Whether this brand is featured on the Home page Selected Work section */
  featured?: boolean;
}

/**
 * Single source of truth for real brand identity projects (`src/content/brands.ts`, Prompt Part 2.1 & 2.3).
 *
 * TODO: confirm the spelling and styling of each brand name (`Tekora`, `Bernie`, `AshandBill`, `Puresprout`).
 * Optional fields (`industry`, `year`, `role`, `deliverables`, `colors`, `heroFocus`) stay hidden until filled.
 */
export const BRANDS: readonly BrandDefinition[] = [
  {
    slug: 'tekora',
    name: 'Tekora',
    tags: ['BRAND IDENTITY'],
    summary: 'Brand identity for Tekora.',
    featured: true,
    // TODO: fill industry when ready (leave empty to hide)
    industry: '',
    // TODO: fill year when ready (leave empty to hide)
    year: '',
    // TODO: fill role when ready (leave empty to hide)
    role: '',
    // TODO: fill deliverables array when ready (leave empty to hide)
    deliverables: [],
    // TODO: fill brand palette hex values when ready (leave empty to hide)
    colors: [],
    // TODO: adjust heroFocus (e.g. "center" or "50% 40%") after uploading tekora1.png
    heroFocus: 'center',
  },
  {
    slug: 'bernie',
    name: 'Bernie',
    tags: ['BRAND IDENTITY'],
    summary: 'Brand identity for Bernie.',
    featured: false,
    // TODO: fill industry when ready (leave empty to hide)
    industry: '',
    // TODO: fill year when ready (leave empty to hide)
    year: '',
    // TODO: fill role when ready (leave empty to hide)
    role: '',
    // TODO: fill deliverables array when ready (leave empty to hide)
    deliverables: [],
    // TODO: fill brand palette hex values when ready (leave empty to hide)
    colors: [],
    // TODO: adjust heroFocus after uploading bernie1.png
    heroFocus: 'center',
  },
  {
    slug: 'ashandbill',
    name: 'AshandBill',
    tags: ['BRAND IDENTITY'],
    summary: 'Brand identity for AshandBill.',
    featured: false,
    // TODO: fill industry when ready (leave empty to hide)
    industry: '',
    // TODO: fill year when ready (leave empty to hide)
    year: '',
    // TODO: fill role when ready (leave empty to hide)
    role: '',
    // TODO: fill deliverables array when ready (leave empty to hide)
    deliverables: [],
    // TODO: fill brand palette hex values when ready (leave empty to hide)
    colors: [],
    // TODO: adjust heroFocus after uploading ashandbill1.png
    heroFocus: 'center',
  },
  {
    slug: 'puresprout',
    name: 'Puresprout',
    tags: ['BRAND IDENTITY'],
    summary: 'Brand identity for Puresprout.',
    featured: false,
    // TODO: fill industry when ready (leave empty to hide)
    industry: '',
    // TODO: fill year when ready (leave empty to hide)
    year: '',
    // TODO: fill role when ready (leave empty to hide)
    role: '',
    // TODO: fill deliverables array when ready (leave empty to hide)
    deliverables: [],
    // TODO: fill brand palette hex values when ready (leave empty to hide)
    colors: [],
    // TODO: adjust heroFocus after uploading puresprout1.png
    heroFocus: 'center',
  },
] as const;

type ManifestShape = {
  brands?: Record<string, IndexedBrandRecord>;
};

const manifest = brandMediaManifest as ManifestShape;

export function getIndexedBrandImages(slug: string): IndexedBrandImage[] {
  return manifest.brands?.[slug]?.images ?? [];
}

/**
 * Assigns natural-ratio gallery layouts (Prompt Part 2.2):
 * - Wide images (aspectRatio > 1.3) span the full width (`layout: 'full'`).
 * - Tall or square images (aspectRatio <= 1.3) are paired two-up (`layout: 'two-up'`)
 *   when consecutive, or offset (`offset-left` / `offset-right`) when standing alone,
 *   so the gallery feels editorial and never crops any image.
 */
export function buildBrandGallerySlots(
  brand: BrandDefinition,
  galleryImages: readonly IndexedBrandImage[],
): ProjectMediaSlot[] {
  const slots: ProjectMediaSlot[] = [];
  let i = 0;
  let offsetToggle = false;

  while (i < galleryImages.length) {
    const img = galleryImages[i]!;
    const displayIndex = i + 2; // image 1 is cover, gallery starts at image 2
    const isWide = img.aspectRatio > 1.3;

    if (isWide) {
      slots.push({
        type: 'image',
        src: img.src,
        width: img.width,
        height: img.height,
        blurDataURL: img.blurDataURL,
        aspectRatio: 'natural',
        label: brand.name,
        alt: `${brand.name} brand identity, image ${displayIndex}`,
        layout: 'full',
      });
      i += 1;
      continue;
    }

    // Check if the next image is also tall/square so we can pair them two-up
    const nextImg = galleryImages[i + 1];
    if (nextImg && nextImg.aspectRatio <= 1.3) {
      slots.push({
        type: 'image',
        src: img.src,
        width: img.width,
        height: img.height,
        blurDataURL: img.blurDataURL,
        aspectRatio: 'natural',
        label: brand.name,
        alt: `${brand.name} brand identity, image ${displayIndex}`,
        layout: 'two-up',
      });
      slots.push({
        type: 'image',
        src: nextImg.src,
        width: nextImg.width,
        height: nextImg.height,
        blurDataURL: nextImg.blurDataURL,
        aspectRatio: 'natural',
        label: brand.name,
        alt: `${brand.name} brand identity, image ${displayIndex + 1}`,
        layout: 'two-up',
      });
      i += 2;
      continue;
    }

    const layout: GalleryBlockLayout = offsetToggle ? 'offset-right' : 'offset-left';
    offsetToggle = !offsetToggle;

    slots.push({
      type: 'image',
      src: img.src,
      width: img.width,
      height: img.height,
      blurDataURL: img.blurDataURL,
      aspectRatio: 'natural',
      label: brand.name,
      alt: `${brand.name} brand identity, image ${displayIndex}`,
      layout,
    });
    i += 1;
  }

  return slots;
}

/**
 * Converts a `BrandDefinition` + its indexed images from `brand-media.json`
 * into a `ProjectItem` for the Branding category.
 * - Image 1 is the cover (used on cards, selector previews, scroll frames, case study hero, Home, and OG image).
 * - Images 2+ fill the case study gallery in numeric order at their natural aspect ratios.
 * - If no images are uploaded yet, `heroSlot` uses `type: 'typographic'` so cards and frames
 *   render a deliberate typographic block (brand name in Display L on `--surface` with mono tags)
 *   and the case study omits the gallery cleanly.
 */
export function buildBrandProjectItem(
  brand: BrandDefinition,
  index: number,
  overrideImages?: readonly IndexedBrandImage[],
): ProjectItem {
  const images = overrideImages ?? getIndexedBrandImages(brand.slug);
  const cover = images[0];
  const galleryImages = images.slice(1);

  const heroSlot: ProjectMediaSlot = cover
    ? {
        type: 'image',
        src: cover.src,
        width: cover.width,
        height: cover.height,
        blurDataURL: cover.blurDataURL,
        objectPosition: brand.heroFocus || 'center',
        aspectRatio: '16/9',
        label: brand.name,
        alt: `${brand.name} brand identity, image 1`,
      }
    : {
        type: 'typographic',
        aspectRatio: '16/9',
        label: brand.name,
        alt: `${brand.name} brand identity`,
        typographicTitle: brand.name,
        typographicTags: brand.tags,
      };

  const gallerySlots = buildBrandGallerySlots(brand, galleryImages);

  const nonEmpty = (val?: string) => (val && val.trim().length > 0 ? val.trim() : undefined);

  return {
    slug: brand.slug,
    category: 'branding',
    kind: 'real',
    number: String(index + 1).padStart(2, '0'),
    title: brand.name,
    year: nonEmpty(brand.year),
    industry: nonEmpty(brand.industry),
    services: brand.tags,
    deliverables:
      brand.deliverables && brand.deliverables.length > 0 ? brand.deliverables : undefined,
    colors: brand.colors && brand.colors.length > 0 ? brand.colors : undefined,
    client: brand.name,
    role: nonEmpty(brand.role),
    result: brand.summary,
    summary: brand.summary,
    isConcept: false,
    featured: Boolean(brand.featured),
    featuredOnHome: Boolean(brand.featured),
    href: `/work/branding/${brand.slug}`,
    media: {
      ...heroSlot,
      hero: heroSlot,
      gallery: gallerySlots,
    },
  };
}

export const REAL_BRAND_PROJECTS: ProjectItem[] = BRANDS.map((brand, idx) =>
  buildBrandProjectItem(brand, idx),
);
