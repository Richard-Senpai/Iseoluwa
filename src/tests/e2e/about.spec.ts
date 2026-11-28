import { expect, test } from '@playwright/test';

const ALL_ROUTES = [
  '/',
  '/services',
  '/work',
  '/work/branding',
  '/work/websites',
  '/work/marketing',
  '/about',
  '/contact',
  '/faq',
];

test.describe('Cleanup & Levitating Team Card Carousel (/about)', () => {
  test('no canvas or flowing-line elements exist on any route, and the About name section has no canvas and no pin', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const route of ALL_ROUTES) {
      await page.goto(route);
      await expect(page.locator('canvas'), `Canvas found on ${route}`).toHaveCount(0);
      await expect(
        page.locator('[data-testid*="flowing-line"]'),
        `Flowing line found on ${route}`,
      ).toHaveCount(0);
    }

    await page.goto('/about');
    const nameSection = page.locator('#the-name');
    await expect(nameSection).toBeVisible();
    await expect(nameSection).toContainText('01 / THE NAME');
    await expect(nameSection).toContainText('Pronounced ee-sheh-oh-loo-wah');
    await expect(nameSection).toContainText(
      'Iseoluwa means "the work of God." It is the standard we hold ourselves to. We dot every i, cross every t, and iron out every rough edge, because we treat every project as work done unto the Lord.',
    );
    await expect(nameSection.locator('canvas')).toHaveCount(0);
    await expect(nameSection.locator('.pin-spacer')).toHaveCount(0);
    await expect(page.locator('[data-testid="name-pinned-scene"]')).toHaveCount(0);
  });

  test('carousel renders 4 cards in SSR HTML, follows white/black/dark-green/black theme cycle with >= 4.5:1 contrast, supports drag & arrow keys, loops after 4 next clicks, blurs inactive cards while active card has filter:none, and marks clones aria-hidden', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto('/about');
    const html = (await response?.text()) ?? '';

    // 1. All four members & dialog bios render in the server-rendered HTML
    expect(html).toContain('Ojedayo Richard Iseoluwa');
    expect(html).toContain('Daniel Oshinaike');
    expect(html).toContain('Abdulmaleek Asimiyu');
    expect(html).toContain('Jessica Omotayo');
    expect(html).toContain('02 / THE TEAM');
    expect(html).toContain('Meet the people behind Iséoluwa.');

    // 4 original cards exist
    const memberIds = ['iseoluwa', 'daniel', 'maleek', 'jessica'] as const;
    for (const id of memberIds) {
      await expect(page.getByTestId(`team-card-${id}`)).toHaveCount(1);
    }

    // Clones are aria-hidden="true"
    const cloneSlides = page.locator('[data-carousel-slot][aria-hidden="true"]');
    expect(await cloneSlides.count()).toBe(8);

    // 2. Verify computed backgrounds follow white (#ffffff), black (#0a0a0a), dark-green (#0b4d34), black (#0a0a0a)
    //    and no two neighbouring cards (including wrap-around) share a background colour, plus >= 4.5:1 text contrast
    const themeCheck = await page.evaluate((ids) => {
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
      const contrast = (a: string, b: string) => {
        const l1 = lum(parseRgb(a));
        const l2 = lum(parseRgb(b));
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };

      const backgrounds: string[] = [];
      const themes: string[] = [];
      const lowContrast: string[] = [];

      for (const id of ids) {
        const card = document.querySelector<HTMLElement>(`[data-testid="team-card-${id}"]`);
        const panel = document.querySelector<HTMLElement>(
          `[data-testid="team-card-panel-${id}"]`,
        );
        if (!card || !panel) continue;
        const cardBg = window.getComputedStyle(card).backgroundColor;
        const panelBg = window.getComputedStyle(panel).backgroundColor;
        backgrounds.push(cardBg);
        themes.push(card.dataset.theme ?? '');

        const textNodes = Array.from(panel.querySelectorAll<HTMLElement>('p'));
        for (const p of textNodes) {
          const ratio = contrast(window.getComputedStyle(p).color, panelBg);
          if (ratio < 4.5) {
            lowContrast.push(`${id}: "${p.textContent}" contrast=${ratio.toFixed(2)}`);
          }
        }
      }

      const neighborConflicts: string[] = [];
      for (let i = 0; i < backgrounds.length; i++) {
        const curr = backgrounds[i];
        const next = backgrounds[(i + 1) % backgrounds.length];
        if (curr === next) {
          neighborConflicts.push(`Card ${i} and ${(i + 1) % backgrounds.length} share ${curr}`);
        }
      }

      return { backgrounds, themes, neighborConflicts, lowContrast };
    }, memberIds);

    expect(themeCheck.themes).toEqual(['white', 'black', 'dark-green', 'black']);
    expect(themeCheck.backgrounds).toEqual([
      'rgb(255, 255, 255)',
      'rgb(10, 10, 10)',
      'rgb(11, 77, 52)',
      'rgb(10, 10, 10)',
    ]);
    expect(themeCheck.neighborConflicts).toEqual([]);
    expect(themeCheck.lowContrast).toEqual([]);

    // 3. Active card has computed filter: none while inactive cards have blur > 0
    const filterCheck = await page.evaluate(() => {
      const activeVisual = document.querySelector<HTMLElement>(
        '[data-testid="team-card-visual-iseoluwa"]',
      );
      const inactiveVisual = document.querySelector<HTMLElement>(
        '[data-testid="team-card-visual-daniel"]',
      );
      return {
        activeFilter: activeVisual ? window.getComputedStyle(activeVisual).filter : '',
        inactiveFilter: inactiveVisual ? window.getComputedStyle(inactiveVisual).filter : '',
      };
    });
    expect(filterCheck.activeFilter).toBe('none');
    expect(filterCheck.inactiveFilter).toContain('blur(');

    // 4. Pressing next 4 times steps through all 4 members and returns to the first
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('01 / 04');
    const nextBtn = page.getByTestId('team-carousel-next');

    await nextBtn.click();
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('02 / 04');
    await expect(page.getByTestId('team-card-daniel')).toHaveAttribute('data-active', 'true');

    await nextBtn.click();
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('03 / 04');
    await expect(page.getByTestId('team-card-maleek')).toHaveAttribute('data-active', 'true');

    await nextBtn.click();
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('04 / 04');
    await expect(page.getByTestId('team-card-jessica')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('team-carousel-live-region')).toHaveText(
      'Jessica Omotayo, Marketer and Social Media Manager, 4 of 4',
    );

    await nextBtn.click();
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('01 / 04');
    await expect(page.getByTestId('team-card-iseoluwa')).toHaveAttribute('data-active', 'true');

    // 5. Arrow keys change the active card
    await page.getByTestId('team-card-iseoluwa').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('02 / 04');
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('01 / 04');

    // 6. Dragging changes the active card
    await page.locator('#the-team').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const cardBox = await page.getByTestId('team-card-iseoluwa').boundingBox();
    expect(cardBox).not.toBeNull();
    const startX = cardBox!.x + cardBox!.width / 2;
    const startY = cardBox!.y + cardBox!.height / 2;

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX - 280, startY, { steps: 12 });
    await page.mouse.up();

    await expect(page.getByTestId('team-carousel-counter')).toHaveText('02 / 04');
  });

  test('at 390px wide, one card is centred and neighbours peek at left and right edges; at 1440px, active card is centred with neighbours visible', async ({
    page,
  }) => {
    // 1. Mobile (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');
    await page.locator('#the-team').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const mobileGeometry = await page.evaluate(() => {
      const vw = window.innerWidth;
      const activeCard = document.querySelector<HTMLElement>(
        '[data-testid="team-card-iseoluwa"]',
      );
      const rightNeighbor = document.querySelector<HTMLElement>(
        '[data-testid="team-card-daniel"]',
      );
      const leftClone = document.querySelector<HTMLElement>(
        '[data-carousel-slot="3"]', // copy 0 jessica immediately left of copy 1 iseoluwa (slot 4)
      );

      if (!activeCard || !rightNeighbor || !leftClone) return null;
      const activeRect = activeCard.getBoundingClientRect();
      const rightRect = rightNeighbor.getBoundingClientRect();
      const leftRect = leftClone.getBoundingClientRect();

      return {
        vw,
        activeCenterDelta: Math.abs(activeRect.left + activeRect.width / 2 - vw / 2),
        leftPeekingInside: leftRect.right > 4 && leftRect.left < 0,
        rightPeekingInside: rightRect.left < vw - 4 && rightRect.right > vw,
      };
    });

    expect(mobileGeometry).not.toBeNull();
    expect(mobileGeometry!.activeCenterDelta).toBeLessThanOrEqual(4);
    expect(mobileGeometry!.leftPeekingInside).toBe(true);
    expect(mobileGeometry!.rightPeekingInside).toBe(true);

    // 2. Desktop (1440px)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');
    await page.locator('#the-team').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const desktopGeometry = await page.evaluate(() => {
      const vw = window.innerWidth;
      const activeCard = document.querySelector<HTMLElement>(
        '[data-testid="team-card-iseoluwa"]',
      );
      const rightNeighbor = document.querySelector<HTMLElement>(
        '[data-testid="team-card-daniel"]',
      );
      const leftClone = document.querySelector<HTMLElement>(
        '[data-carousel-slot="3"]',
      );

      if (!activeCard || !rightNeighbor || !leftClone) return null;
      const activeRect = activeCard.getBoundingClientRect();
      const rightRect = rightNeighbor.getBoundingClientRect();
      const leftRect = leftClone.getBoundingClientRect();

      return {
        activeCenterDelta: Math.abs(activeRect.left + activeRect.width / 2 - vw / 2),
        leftVisible: leftRect.right > 40,
        rightVisible: rightRect.left < vw - 40,
      };
    });

    expect(desktopGeometry).not.toBeNull();
    expect(desktopGeometry!.activeCenterDelta).toBeLessThanOrEqual(4);
    expect(desktopGeometry!.leftVisible).toBe(true);
    expect(desktopGeometry!.rightVisible).toBe(true);
  });

  test('tapping active card opens dialog[open], portrait is left of text at 1440px and stacked at 390px, dialog has zero filter/backdrop-filter, founder dialog has portfolio link, and Escape restores focus to the card', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');
    await page.locator('#the-team').scrollIntoViewIfNeeded();

    const founderCard = page.getByTestId('team-card-iseoluwa');
    await founderCard.click();

    const founderDialog = page.getByTestId('team-dialog-iseoluwa');
    await expect(founderDialog).toHaveAttribute('open', '');
    await page.waitForTimeout(700); // allow 0.6s GSAP Flip portrait zoom to complete

    // Verify 2-column layout at 1440px: portrait's right edge is left of the text column
    const desktopDialogLayout = await page.evaluate(() => {
      const dialog = document.querySelector<HTMLElement>(
        '[data-testid="team-dialog-iseoluwa"]',
      );
      const portrait = document.querySelector<HTMLElement>(
        '[data-testid="team-dialog-portrait-iseoluwa"]',
      );
      const content = document.querySelector<HTMLElement>(
        '[data-testid="team-dialog-content-iseoluwa"]',
      );
      if (!dialog || !portrait || !content) return null;

      const pRect = portrait.getBoundingClientRect();
      const cRect = content.getBoundingClientRect();

      // Walk up from dialog content to body and confirm zero filter or backdrop-filter
      const filterViolations: string[] = [];
      let curr: HTMLElement | null = content;
      while (curr && curr !== document.documentElement) {
        const cs = window.getComputedStyle(curr);
        if (cs.filter !== 'none') {
          filterViolations.push(`${curr.tagName} filter=${cs.filter}`);
        }
        if (cs.backdropFilter && cs.backdropFilter !== 'none') {
          filterViolations.push(`${curr.tagName} backdropFilter=${cs.backdropFilter}`);
        }
        curr = curr.parentElement;
      }

      return {
        portraitRight: pRect.right,
        contentLeft: cRect.left,
        filterViolations,
      };
    });

    expect(desktopDialogLayout).not.toBeNull();
    expect(desktopDialogLayout!.portraitRight).toBeLessThanOrEqual(
      desktopDialogLayout!.contentLeft + 2,
    );
    expect(desktopDialogLayout!.filterViolations).toEqual([]);

    // Founder's dialog contains portfolio link with target="_blank" and rel="noopener noreferrer"
    const portfolioLink = page.getByTestId('founder-portfolio-link');
    await expect(portfolioLink).toBeVisible();
    await expect(portfolioLink).toHaveAttribute('href', 'http://senpaididit.vercel.app/');
    await expect(portfolioLink).toHaveAttribute('target', '_blank');
    await expect(portfolioLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Escape closes the dialog and restores focus to the opening card
    await page.keyboard.press('Escape');
    await expect(founderDialog).not.toHaveAttribute('open', '');
    const focusedTestId = await page.evaluate(
      () => (document.activeElement as HTMLElement | null)?.dataset.testid,
    );
    expect(focusedTestId).toBe('team-card-iseoluwa');

    // Verify stacked layout at 390px
    await page.setViewportSize({ width: 390, height: 844 });
    await founderCard.click();
    await expect(founderDialog).toHaveAttribute('open', '');
    await page.waitForTimeout(700);

    const mobileDialogLayout = await page.evaluate(() => {
      const portrait = document.querySelector<HTMLElement>(
        '[data-testid="team-dialog-portrait-iseoluwa"]',
      );
      const content = document.querySelector<HTMLElement>(
        '[data-testid="team-dialog-content-iseoluwa"]',
      );
      if (!portrait || !content) return null;
      const pRect = portrait.getBoundingClientRect();
      const cRect = content.getBoundingClientRect();
      return {
        portraitBottom: pRect.bottom,
        contentTop: cRect.top,
      };
    });

    expect(mobileDialogLayout).not.toBeNull();
    expect(mobileDialogLayout!.portraitBottom).toBeLessThanOrEqual(
      mobileDialogLayout!.contentTop + 2,
    );
  });

  test('under reduced motion, cards have no float animation (transforms stay constant over 2 seconds)', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');
    await page.locator('#the-team').scrollIntoViewIfNeeded();

    const getFloatTransforms = async () =>
      page.evaluate(() =>
        ['iseoluwa', 'daniel', 'maleek', 'jessica'].map((id) => {
          const el = document.querySelector<HTMLElement>(
            `[data-testid="team-card-float-${id}"]`,
          );
          return el ? window.getComputedStyle(el).transform : 'missing';
        }),
      );

    const t0 = await getFloatTransforms();
    await page.waitForTimeout(2000);
    const t1 = await getFloatTransforms();

    for (const tr of t0) {
      expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(tr);
    }
    expect(t1).toEqual(t0);
  });
});
