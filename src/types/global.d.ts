declare module '*.css';

declare module '*scripts/index-brand-images.mjs' {
  import type { BrandSlug, IndexedBrandRecord } from '@/content/brands';

  export const BRAND_SLUGS: readonly BrandSlug[];

  export function indexBrandImages(options?: {
    brandsRoot?: string;
    outputPaths?: string[];
    silent?: boolean;
  }): Promise<{
    generatedAt: string;
    brands: Record<BrandSlug, IndexedBrandRecord>;
  }>;

  export function checkBrandImages(options?: {
    brandsRoot?: string;
    silent?: boolean;
  }): Promise<
    Array<{
      slug: string;
      filename: string;
      kind: 'pattern' | 'file-size' | 'dimensions' | 'unreadable';
      message: string;
    }>
  >;
}
