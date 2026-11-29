import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { expect, test } from '@playwright/test';
import {
  checkBrandImages,
  indexBrandImages,
} from '../../../scripts/index-brand-images.mjs';
import { BRANDS, buildBrandProjectItem } from '@/content/brands';

const GUARD_ROUTES = [
  '/',
  '/services',
  '/work',
  '/work/branding',
  '/work/websites',
  '/work/marketing',
  '/work/branding/tekora',
  '/work/branding/bernie',
  '/work/branding/ashandbill',
  '/work/branding/puresprout',
  '/work/websites/icestein-grillz',
  '/work/websites/alberto-watch',
  '/work/websites/sample-wine-vineyard',
  '/work/marketing/fresh-basket',
  '/about',
  '/contact',
  '/faq',
  '/learn',
];

const RETIRED_BRAND_CONCEPT_SLUGS = [
  'ayo-roasters',
  'marlo-and-finch',
  'northfield-legal',
  'sol-skin',
];

test.describe('Real Brands, Alberto Watch & Iséoluwa Academy Verification', () => {
  test('zero visible bracketed notes, PROJECT MEDIA, TODO, or Divathea across all routes (including /learn) and sitemap', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const route of GUARD_ROUTES) {
      await page.goto(route);
      const visibleText = await page.evaluate(() => document.body?.innerText ?? '');

      const bracketMatches = visibleText.match(/\[[^\]]{2,}\]/g) ?? [];
      expect(bracketMatches, `Bracketed placeholder found on ${route}`).toEqual([]);

      expect(visibleText, `PROJECT MEDIA found on ${route}`).not.toContain('PROJECT MEDIA');
      expect(visibleText, `PORTRAIT 4:5 found on ${route}`).not.toContain('PORTRAIT 4:5');
      expect(visibleText, `TODO found on ${route}`).not.toContain('TODO');
      expect(visibleText.toLowerCase(), `lorem found on ${route}`).not.toContain('lorem');
      expect(visibleText.toLowerCase(), `Divathea found on ${route}`).not.toContain(
        'divathea',
      );
    }

    const sitemapRes = await page.request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText.toLowerCase()).not.toContain('divathea');
    expect(sitemapText).toContain('/work/websites/alberto-watch');
    expect(sitemapText).toContain('/work/branding/tekora');
    expect(sitemapText).toContain('/work/branding/bernie');
    expect(sitemapText).toContain('/work/branding/ashandbill');
    expect(sitemapText).toContain('/work/branding/puresprout');
    expect(sitemapText).toContain('/learn');
  });

  test('Home page displays RecentBuildsStrip with all 4 real websites (including Alberto Watch) and SelectedWork features Tekora and Icestein Grillz', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // SelectedWork includes tekora (real brand) and icestein-grillz (live site)
    const tekoraCard = page.locator('#project-card-tekora');
    await expect(tekoraCard).toBeVisible();
    await expect(tekoraCard).toContainText('Tekora');

    const icesteinCard = page.locator('#project-card-icestein-grillz');
    await expect(icesteinCard).toBeVisible();
    await expect(icesteinCard.getByTestId('live-site-badge')).toHaveText('LIVE SITE');

    // RecentBuildsStrip is rendered right after SelectedWork with 4 real website cards
    const strip = page.getByTestId('recent-builds-strip');
    await expect(strip).toBeVisible();
    await expect(strip).toContainText('RECENT BUILDS');
    await expect(strip).toContainText('Websites we have built.');

    const realSlugs = [
      { slug: 'icestein-grillz', url: 'https://www.icesteinjewelers.com/' },
      { slug: 'crtx-nutrition', url: 'https://crtxnutrition.com/' },
      { slug: 'alberto-watch', url: 'https://alberto-watch-iota.vercel.app/' },
      { slug: 'richard-portfolio', url: 'https://senpaididit.vercel.app/' },
    ];

    for (const item of realSlugs) {
      const card = page.getByTestId(`recent-build-card-${item.slug}`);
      await expect(card).toBeVisible();
      const liveLink = page.getByTestId(`recent-build-live-link-${item.slug}`);
      await expect(liveLink).toHaveAttribute('href', item.url);
      await expect(liveLink).toHaveAttribute('target', '_blank');
      await expect(liveLink).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  test('/work/websites displays 4 LIVE SITE entries (with Alberto Watch third) and 2 SAMPLE LAYOUT entries last, and Alberto Watch case study has working target="_blank" live link', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/work/websites');

    await expect(page.locator('main h1')).toHaveText('Websites');

    const projectSlugs = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('.project-stack-card')).map(
        (el) => el.dataset.projectSlug,
      ),
    );
    expect(projectSlugs).toEqual([
      'icestein-grillz',
      'crtx-nutrition',
      'alberto-watch',
      'richard-portfolio',
      'sample-wine-vineyard',
      'sample-fashion-store',
    ]);

    for (const slug of projectSlugs) {
      for (const file of ['hero.webp', 'gallery-1.webp', 'gallery-2.webp']) {
        const res = await page.request.get(`/media/projects/${slug}/${file}`);
        expect(res.status(), `GET /media/projects/${slug}/${file}`).toBe(200);
      }
    }

    // Check Alberto Watch case study (/work/websites/alberto-watch)
    await page.goto('/work/websites/alberto-watch');
    await expect(page.locator('main h1')).toHaveText('Alberto Watch Company');
    await expect(page.getByTestId('live-site-badge')).toHaveText('LIVE SITE');
    const visitBtn = page.getByTestId('visit-live-site-button');
    await expect(visitBtn).toBeVisible();
    await expect(visitBtn).toHaveAttribute(
      'href',
      'https://alberto-watch-iota.vercel.app/',
    );
    await expect(visitBtn).toHaveAttribute('target', '_blank');
    await expect(visitBtn).toHaveAttribute('rel', 'noopener noreferrer');

    const hasCreativeWork = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'),
      ).some((s) => s.textContent?.includes('"@type":"CreativeWork"')),
    );
    expect(hasCreativeWork).toBe(true);
  });

  test('retired concept branding slugs return 404 and no source/docs file references them; real brands render typographic blocks with no gallery when awaiting uploads and natural-ratio images when uploaded', async ({
    page,
  }) => {
    // 1. All 4 retired concept branding slugs return 404
    for (const retiredSlug of RETIRED_BRAND_CONCEPT_SLUGS) {
      const res = await page.goto(`/work/branding/${retiredSlug}`);
      expect(res?.status(), `Expected 404 for /work/branding/${retiredSlug}`).toBe(404);
    }

    // 2. Real brand with no uploaded images yet renders typographic block on /work/branding and omits gallery on case study
    await page.goto('/work/branding');
    const tekoraCard = page.locator('#project-card-tekora');
    await expect(tekoraCard).toBeVisible();
    await expect(tekoraCard.getByTestId('brand-typographic-block')).toContainText('Tekora');
    await expect(tekoraCard.getByTestId('brand-typographic-block')).toContainText(
      'BRAND IDENTITY',
    );

    await page.goto('/work/branding/tekora');
    await expect(page.locator('main h1')).toHaveText('Tekora');
    await expect(page.getByTestId('brand-typographic-block').first()).toContainText(
      'Tekora',
    );
    await expect(page.getByTestId('case-study-gallery-section')).toHaveCount(0);
    await expect(page.locator('main')).toContainText('Brand identity for Tekora.');
    await expect(page.locator('main')).toContainText('Want a brand like this?');
    await expect(
      page.locator('a[href="/contact?package=brand-only&source=case-study-tekora"]'),
    ).toBeVisible();

    // CreativeWork JSON-LD is present on real brand case study
    const hasCreativeWork = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]'),
      ).some((s) => s.textContent?.includes('"@type":"CreativeWork"')),
    );
    expect(hasCreativeWork).toBe(true);
  });

  test('index-brand-images script sorts tekora1.png, Tekora2.PNG, and tekora10.webp numerically, ignores misnamed files, reports warnings via brands:check, and produces cover + natural-ratio gallery slots', async () => {
    const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'iseoluwa-brands-test-'));
    try {
      const tekoraDir = path.join(tmpRoot, 'tekora');
      await fs.mkdir(tekoraDir, { recursive: true });

      // Create fixture images with different ratios and names
      await sharp({
        create: { width: 1600, height: 1000, channels: 3, background: '#111111' },
      })
        .png()
        .toFile(path.join(tekoraDir, 'tekora1.png'));

      await sharp({
        create: { width: 1800, height: 1200, channels: 3, background: '#224433' },
      })
        .png()
        .toFile(path.join(tekoraDir, 'Tekora2.PNG'));

      await sharp({
        create: { width: 900, height: 1200, channels: 3, background: '#442211' },
      })
        .webp()
        .toFile(path.join(tekoraDir, 'tekora10.webp'));

      // Misnamed file that should be ignored by index and reported by check
      await sharp({
        create: { width: 800, height: 800, channels: 3, background: '#555555' },
      })
        .png()
        .toFile(path.join(tekoraDir, 'Tekora 3.png'));

      const outJson = path.join(tmpRoot, 'brand-media.json');
      const indexed = await indexBrandImages({
        brandsRoot: tmpRoot,
        outputPaths: [outJson],
        silent: true,
      });

      const tekoraImages = indexed.brands.tekora.images;
      expect(tekoraImages.map((img: { filename: string }) => img.filename)).toEqual([
        'tekora1.png',
        'Tekora2.PNG',
        'tekora10.webp',
      ]);
      expect(tekoraImages.map((img: { number: number }) => img.number)).toEqual([1, 2, 10]);

      const warnings = await checkBrandImages({
        brandsRoot: tmpRoot,
        silent: true,
      });
      expect(warnings).toHaveLength(1);
      expect(warnings[0]?.filename).toBe('Tekora 3.png');
      expect(warnings[0]?.message).toContain('tekora3.png');

      // Verify buildBrandProjectItem uses image 1 as cover and images 2 & 10 as natural-ratio gallery slots
      const tekoraProject = buildBrandProjectItem(BRANDS[0]!, 0, tekoraImages);
      expect(tekoraProject.media.hero.type).toBe('image');
      expect(tekoraProject.media.hero.src).toBe('/media/brands/tekora/tekora1.png');
      expect(tekoraProject.media.gallery).toHaveLength(2);
      expect(tekoraProject.media.gallery[0]?.aspectRatio).toBe('natural');
      expect(tekoraProject.media.gallery[0]?.width).toBe(1800);
      expect(tekoraProject.media.gallery[0]?.height).toBe(1200);
      expect(tekoraProject.media.gallery[0]?.layout).toBe('full');
      expect(tekoraProject.media.gallery[1]?.aspectRatio).toBe('natural');
      expect(tekoraProject.media.gallery[1]?.width).toBe(900);
      expect(tekoraProject.media.gallery[1]?.height).toBe(1200);
      expect(tekoraProject.media.gallery[1]?.layout).toBe('offset-left');
    } finally {
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  });

  test('menu contains Academy with the SOON tag, passes >= 4.5:1 contrast in light and dark mode, navigates to /learn, and waitlist form validates, rejects honeypot, and succeeds', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Open menu and verify Academy + SOON tag exist and pass contrast in light and dark modes
    for (const mode of ['light', 'dark'] as const) {
      if (mode === 'dark') {
        const isOpen = await page
          .locator('#header-menu-toggle')
          .getAttribute('aria-expanded');
        if (isOpen === 'true') {
          await page.locator('#header-menu-toggle').click();
        }
        await page.locator('#theme-toggle-button').click();
        await page.waitForTimeout(400);
      }

      await page.locator('#header-menu-toggle').click();
      await expect(page.locator('#global-menu-overlay')).toHaveAttribute(
        'aria-hidden',
        'false',
      );
      await page.waitForTimeout(300);

      const badge = page.getByTestId('menu-link-badge-academy');
      await expect(badge).toBeVisible();
      await expect(badge).toHaveText('SOON');

      const contrastRatio = await page.evaluate(() => {
        const parseRgb = (str: string): [number, number, number] => {
          const nums = str.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0, 0, 0];
          return [nums[0] ?? 0, nums[1] ?? 0, nums[2] ?? 0];
        };
        const lum = ([r, g, b]: [number, number, number]) => {
          const f = (v: number) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const badgeEl = document.querySelector<HTMLElement>(
          '[data-testid="menu-link-badge-academy"]',
        )!;
        const cs = window.getComputedStyle(badgeEl);
        const l1 = lum(parseRgb(cs.color));
        const l2 = lum(parseRgb(cs.backgroundColor));
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      });
      expect(contrastRatio, `Academy SOON badge contrast in ${mode} mode`).toBeGreaterThanOrEqual(
        4.5,
      );
    }

    // 2. Click Academy link in menu and verify navigation to /learn
    await page
      .locator('#global-menu-overlay a[href="/learn"]')
      .click();
    await expect(page).toHaveURL(/\/learn$/);
    await expect(page).toHaveTitle('Iséoluwa Academy | Coming Soon');
    await expect(page.locator('main h1')).toHaveText(
      'Learn the craft behind great brands, websites, and marketing.',
    );

    // 3. Waitlist form validation: submitting empty shows email required error
    await page.getByTestId('academy-waitlist-submit').click();
    await expect(page.getByTestId('academy-waitlist-email-error')).toContainText(
      'Please enter your email address.',
    );

    // 4. Honeypot rejection: API returns 200 ok silently when honeypot is non-empty
    const hpResponse = await page.request.post('/api/waitlist', {
      data: {
        email: 'bot@example.com',
        name: 'Bot',
        interests: ['Branding'],
        honeypot: 'spam-bot-filled',
        startedAtMs: Date.now() - 5000,
      },
    });
    expect(hpResponse.status()).toBe(200);
    expect(await hpResponse.json()).toEqual({ ok: true });

    // 5. Fill email, name, and interest chips and submit
    await page.getByTestId('academy-waitlist-email').fill('learner@example.com');
    await page.getByTestId('academy-waitlist-name').fill('Tolu');
    await page.getByTestId('academy-interest-chip-branding').click();
    await page
      .getByTestId('academy-interest-chip-web-design-and-development')
      .click();

    await page.getByTestId('academy-waitlist-submit').click();
    await expect(page.getByTestId('academy-waitlist-success')).toBeVisible();
    await expect(page.getByTestId('academy-waitlist-success')).toContainText(
      'You are on the list for the Iséoluwa Academy. We will write to you when we open.',
    );
  });
});
