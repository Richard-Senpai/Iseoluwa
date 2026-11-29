export type WorkCategorySlug = 'branding' | 'websites' | 'marketing';

export type ProjectKind = 'real' | 'concept' | 'sample';

export type MediaSlotType = 'placeholder' | 'image' | 'video' | 'typographic';

export type MediaAspectRatio = '16/9' | '4/5' | '1/1' | 'natural';

export type GalleryBlockLayout = 'full' | 'two-up' | 'offset-left' | 'offset-right';

export interface ProjectMediaSlot {
  type: MediaSlotType;
  label: string;
  aspectRatio: MediaAspectRatio;
  src?: string;
  poster?: string;
  blurDataURL?: string;
  alt: string;
  layout?: GalleryBlockLayout;
  width?: number;
  height?: number;
  objectPosition?: string;
  typographicTitle?: string;
  typographicTags?: string[];
}

export interface ProjectTestimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
}

export interface ProjectPhotoCredit {
  photographer: string;
  source: 'Unsplash' | 'Pexels';
  url: string;
  unsplashSearchUrl?: string;
}

export interface WorkCategory {
  slug: WorkCategorySlug;
  number: string;
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  surfaceTone: 'light' | 'inverse';
}

export interface ProjectItem {
  slug: string;
  category: WorkCategorySlug;
  kind: ProjectKind;
  number: string;
  title: string;
  year?: string;
  industry?: string;
  services: string[];
  deliverables?: string[];
  colors?: string[];
  client?: string;
  role?: string;
  liveUrl?: string;
  builtWith?: string[];
  highlights?: string[];
  result: string;
  summary: string;
  challenge?: string;
  approach?: string;
  outcome?: string;
  /** Whether this project is a studio concept project */
  isConcept?: boolean;
  /** Featured on Home page "Selected work" section */
  featured?: boolean;
  /** Alias kept for backward compatibility */
  featuredOnHome?: boolean;
  href: string;
  /** Primary media slot kept backward-compatible with Home `ProjectStack` */
  media: ProjectMediaSlot & {
    hero: ProjectMediaSlot;
    gallery: ProjectMediaSlot[];
  };
  testimonial?: ProjectTestimonial;
  credits?: ProjectPhotoCredit[];
}
