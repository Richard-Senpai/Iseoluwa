import { describe, expect, it } from 'vitest';
import {
  ALL_PROJECTS,
  PROJECTS_CONTENT,
  REAL_WEBSITE_PROJECTS,
  WORK_CATEGORIES,
  getCategoryBySlug,
  getNextCategory,
  getNextProjectInCategory,
  getProjectBySlug,
  getProjectsByCategory,
  getVisibleProjects,
} from '@/content/projects';
import {
  BRANDS,
  buildBrandGallerySlots,
  buildBrandProjectItem,
} from '@/content/brands';
import { parsePackagePrice } from '@/components/ui/PackagePrice';
import { getActiveSocials, SITE_CONTENT } from '@/content/site';
import { waitlistRequestSchema } from '@/lib/schemas/waitlist';
import {
  buildWaitlistStudioNotificationEmail,
  buildWaitlistSubscriberConfirmationEmail,
} from '@/lib/email/waitlist-emails';

describe('Work data model: real brands, real websites, sample layouts & marketing concepts', () => {
  it('defines three ordered categories: branding, websites, marketing', () => {
    expect(WORK_CATEGORIES.map((c) => c.slug)).toEqual(['branding', 'websites', 'marketing']);
  });

  it('defines 4 real brands, 6 websites (4 real + 2 sample), and 4 marketing concepts', () => {
    expect(ALL_PROJECTS).toHaveLength(14);

    const branding = getProjectsByCategory('branding');
    const websites = getProjectsByCategory('websites');
    const marketing = getProjectsByCategory('marketing');

    expect(branding).toHaveLength(4);
    expect(branding.map((p) => p.slug)).toEqual([
      'tekora',
      'bernie',
      'ashandbill',
      'puresprout',
    ]);
    expect(branding.every((p) => p.kind === 'real' && !p.isConcept)).toBe(true);

    expect(websites).toHaveLength(6);
    expect(websites.slice(0, 4).map((p) => p.slug)).toEqual([
      'icestein-grillz',
      'crtx-nutrition',
      'alberto-watch',
      'richard-portfolio',
    ]);
    expect(websites.slice(0, 4).every((p) => p.kind === 'real' && Boolean(p.liveUrl))).toBe(true);

    expect(websites.slice(4).map((p) => p.slug)).toEqual([
      'sample-wine-vineyard',
      'sample-fashion-store',
    ]);
    expect(
      websites
        .slice(4)
        .every(
          (p) =>
            p.kind === 'sample' &&
            !p.liveUrl &&
            !p.client &&
            p.summary === 'A sample layout shown while real projects are being added.',
        ),
    ).toBe(true);

    expect(marketing).toHaveLength(4);
    expect(marketing.every((p) => p.kind === 'concept' && p.isConcept)).toBe(true);

    expect(REAL_WEBSITE_PROJECTS).toHaveLength(4);
    expect(getVisibleProjects(websites)[0]?.kind).toBe('real');
  });

  it('marks tekora, icestein-grillz, and fresh-basket as featured on Home page', () => {
    expect(PROJECTS_CONTENT.map((p) => p.slug)).toEqual([
      'tekora',
      'icestein-grillz',
      'fresh-basket',
    ]);
    expect(PROJECTS_CONTENT.every((p) => p.featured && p.featuredOnHome)).toBe(true);
  });

  it('builds brand project items with typographic cover when empty and image cover + natural-ratio gallery when images exist', () => {
    const tekora = BRANDS[0]!;
    const emptyItem = buildBrandProjectItem(tekora, 0, []);
    expect(emptyItem.media.hero.type).toBe('typographic');
    expect(emptyItem.media.hero.typographicTitle).toBe('Tekora');
    expect(emptyItem.media.gallery).toHaveLength(0);

    const mockImages = [
      {
        number: 1,
        filename: 'tekora1.png',
        src: '/media/brands/tekora/tekora1.png',
        width: 2400,
        height: 1500,
        aspectRatio: 1.6,
        blurDataURL: 'data:image/webp;base64,AAA=',
      },
      {
        number: 2,
        filename: 'tekora2.png',
        src: '/media/brands/tekora/tekora2.png',
        width: 2400,
        height: 1350,
        aspectRatio: 1.7778,
        blurDataURL: 'data:image/webp;base64,BBB=',
      },
      {
        number: 3,
        filename: 'tekora3.png',
        src: '/media/brands/tekora/tekora3.png',
        width: 1200,
        height: 1500,
        aspectRatio: 0.8,
        blurDataURL: 'data:image/webp;base64,CCC=',
      },
      {
        number: 4,
        filename: 'tekora4.png',
        src: '/media/brands/tekora/tekora4.png',
        width: 1200,
        height: 1200,
        aspectRatio: 1.0,
        blurDataURL: 'data:image/webp;base64,DDD=',
      },
    ];

    const populatedItem = buildBrandProjectItem(tekora, 0, mockImages);
    expect(populatedItem.media.hero.type).toBe('image');
    expect(populatedItem.media.hero.src).toBe('/media/brands/tekora/tekora1.png');
    expect(populatedItem.media.hero.alt).toBe('Tekora brand identity, image 1');
    expect(populatedItem.media.gallery).toHaveLength(3);
    expect(populatedItem.media.gallery[0]?.layout).toBe('full');
    expect(populatedItem.media.gallery[0]?.aspectRatio).toBe('natural');
    expect(populatedItem.media.gallery[0]?.alt).toBe('Tekora brand identity, image 2');
    expect(populatedItem.media.gallery[1]?.layout).toBe('two-up');
    expect(populatedItem.media.gallery[2]?.layout).toBe('two-up');

    const singleTallGallery = buildBrandGallerySlots(tekora, [mockImages[2]!]);
    expect(singleTallGallery[0]?.layout).toBe('offset-left');
  });

  it('resolves next category in a loop', () => {
    expect(getNextCategory('branding').slug).toBe('websites');
    expect(getNextCategory('websites').slug).toBe('marketing');
    expect(getNextCategory('marketing').slug).toBe('branding');
  });

  it('resolves next project in the same category and loops after the last', () => {
    const brandingProjects = getProjectsByCategory('branding');
    const first = brandingProjects[0]!;
    const second = brandingProjects[1]!;
    const last = brandingProjects[brandingProjects.length - 1]!;

    expect(getNextProjectInCategory('branding', first.slug).slug).toBe(second.slug);
    expect(getNextProjectInCategory('branding', last.slug).slug).toBe(first.slug);
  });

  it('normalizes web-design and digital-marketing category aliases and returns undefined for unknown slugs', () => {
    expect(getCategoryBySlug('web-design')?.slug).toBe('websites');
    expect(getCategoryBySlug('digital-marketing')?.slug).toBe('marketing');
    expect(getCategoryBySlug('unknown')).toBeUndefined();
    expect(getProjectBySlug('branding', 'non-existent')).toBeUndefined();
  });
});

describe('PackagePrice parser, real contact details & Academy waitlist schema', () => {
  it('parses standard From prices, monthly retainers, and custom package budget copy', () => {
    expect(parsePackagePrice('From $1,500')).toEqual({
      prefix: 'FROM',
      amount: '$1,500',
      suffix: null,
      isCustom: false,
    });
    expect(parsePackagePrice('From ₦400k / month')).toEqual({
      prefix: 'FROM',
      amount: '₦400k',
      suffix: '/ MONTH',
      isCustom: false,
    });
    expect(parsePackagePrice('You set the budget', true)).toEqual({
      prefix: null,
      amount: 'You set the budget',
      suffix: null,
      isCustom: true,
    });
  });

  it('wires real WhatsApp and Instagram details and filters out unconfigured socials', () => {
    expect(SITE_CONTENT.contact.whatsapp.e164).toBe('+2348133696869');
    expect(SITE_CONTENT.contact.whatsapp.href).toContain('https://wa.me/2348133696869');
    expect(SITE_CONTENT.contact.instagram.handle).toBe('@iseoluwahub');
    expect(SITE_CONTENT.contact.instagram.href).toBe('https://www.instagram.com/iseoluwahub/');

    const active = getActiveSocials(SITE_CONTENT.socials);
    expect(active.map((s) => s.id)).toEqual(['instagram', 'whatsapp']);
  });

  it('validates Academy waitlist payloads and builds studio + subscriber emails', () => {
    const valid = waitlistRequestSchema.safeParse({
      email: 'student@example.com',
      name: 'Adaeze',
      interests: ['Branding', 'Web design and development'],
      honeypot: '',
      startedAtMs: Date.now() - 5000,
    });
    expect(valid.success).toBe(true);

    if (valid.success) {
      const studioEmail = buildWaitlistStudioNotificationEmail(valid.data);
      const subEmail = buildWaitlistSubscriberConfirmationEmail(valid.data);
      expect(studioEmail.subject).toContain('student@example.com');
      expect(studioEmail.html).toContain('Branding, Web design and development');
      expect(subEmail.to).toBe('student@example.com');
      expect(subEmail.html).toContain(
        'You are on the list for the Iséoluwa Academy. We will write to you when we open.',
      );
    }
  });
});
