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

  test('carousel renders 4 cards in SSR HTML, verifies 6px frame & 32px/28px outer radius, name/role/badge/pill inside card, white/black/dark-green/black theme cycle with >= 4.5:1 contrast over scrim, drag & arrow keys, and 4-click loop', async ({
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

    // 2. Card spacing, shape, anatomy, theme cycle, and >= 4.5:1 contrast on each theme
    const cardAudit = await page.evaluate((ids) => {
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
      const spacingIssues: string[] = [];
      const outerRadii: string[] = [];
      const innerRadii: string[] = [];

      for (const id of ids) {
        const card = document.querySelector<HTMLElement>(`[data-testid="team-card-${id}"]`);
        const portrait = document.querySelector<HTMLElement>(
          `[data-testid="team-card-portrait-${id}"]`,
        );
        const nameEl = document.querySelector<HTMLElement>(`[data-testid="team-card-name-${id}"]`);
        const badgeEl = document.querySelector<HTMLElement>(
          `[data-testid="team-card-badge-${id}"]`,
        );
        const roleEl = document.querySelector<HTMLElement>(`[data-testid="team-card-role-${id}"]`);
        const counterEl = document.querySelector<HTMLElement>(
          `[data-testid="team-card-counter-${id}"]`,
        );
        const pillEl = document.querySelector<HTMLElement>(`[data-testid="team-card-pill-${id}"]`);

        if (!card || !portrait || !nameEl || !badgeEl || !roleEl || !counterEl || !pillEl) {
          spacingIssues.push(`${id}: missing card anatomy element`);
          continue;
        }

        const cardStyle = window.getComputedStyle(card);
        const portraitStyle = window.getComputedStyle(portrait);
        const cardBg = cardStyle.backgroundColor;
        backgrounds.push(cardBg);
        themes.push(card.dataset.theme ?? '');
        outerRadii.push(cardStyle.borderTopLeftRadius);
        innerRadii.push(portraitStyle.borderTopLeftRadius);

        // Verify 6px frame (padding + 1px border => computed padding is 6px on all sides, and bounding box inset is within 6px +/- 1.5px accounting for 0.94 scale on neighbours)
        for (const side of [
          cardStyle.paddingTop,
          cardStyle.paddingRight,
          cardStyle.paddingBottom,
          cardStyle.paddingLeft,
        ]) {
          if (Math.abs(parseFloat(side) - 6) > 1) {
            spacingIssues.push(`${id}: expected 6px frame padding, got ${side}`);
          }
        }

        if (id === 'iseoluwa') {
          // Active card is at scale 1.0, so boundingBox inset is 6px + 1px border = 7px (within 6px +/- 1px of inner content box)
          const cRect = card.getBoundingClientRect();
          const pRect = portrait.getBoundingClientRect();
          const bTop = parseFloat(cardStyle.borderTopWidth) || 0;
          const bLeft = parseFloat(cardStyle.borderLeftWidth) || 0;
          const bRight = parseFloat(cardStyle.borderRightWidth) || 0;
          const bBottom = parseFloat(cardStyle.borderBottomWidth) || 0;

          const topGap = pRect.top - (cRect.top + bTop);
          const leftGap = pRect.left - (cRect.left + bLeft);
          const rightGap = cRect.right - bRight - pRect.right;
          const bottomGap = cRect.bottom - bBottom - pRect.bottom;

          for (const [label, gap] of [
            ['top', topGap],
            ['left', leftGap],
            ['right', rightGap],
            ['bottom', bottomGap],
          ] as const) {
            if (Math.abs(gap - 6) > 1) {
              spacingIssues.push(`${id}: active card ${label} frame gap=${gap.toFixed(2)}px`);
            }
          }
        }

        // Verify pill is inside the card and says "View profile"
        const cRect = card.getBoundingClientRect();
        const pillRect = pillEl.getBoundingClientRect();
        if (
          pillRect.left < cRect.left ||
          pillRect.right > cRect.right ||
          pillRect.top < cRect.top ||
          pillRect.bottom > cRect.bottom
        ) {
          spacingIssues.push(`${id}: pill is outside card bounds`);
        }
        if (!pillEl.textContent?.includes('View profile')) {
          spacingIssues.push(`${id}: pill missing "View profile" label`);
        }

        // Contrast checks over the scrim's opaque end (cardBg) and inside the pill
        for (const el of [nameEl, roleEl, counterEl, badgeEl]) {
          const ratio = contrast(window.getComputedStyle(el).color, cardBg);
          if (ratio < 4.5) {
            lowContrast.push(`${id}: "${el.textContent?.trim() || 'badge'}" contrast=${ratio.toFixed(2)}`);
          }
        }
        const pillStyle = window.getComputedStyle(pillEl);
        const pillRatio = contrast(pillStyle.color, pillStyle.backgroundColor);
        if (pillRatio < 4.5) {
          lowContrast.push(`${id}: pill contrast=${pillRatio.toFixed(2)}`);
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

      return {
        backgrounds,
        themes,
        neighborConflicts,
        lowContrast,
        spacingIssues,
        outerRadii,
        innerRadii,
      };
    }, memberIds);

    expect(cardAudit.themes).toEqual(['white', 'black', 'dark-green', 'black']);
    expect(cardAudit.backgrounds).toEqual([
      'rgb(255, 255, 255)',
      'rgb(10, 10, 10)',
      'rgb(11, 77, 52)',
      'rgb(10, 10, 10)',
    ]);
    expect(cardAudit.outerRadii).toEqual(['32px', '32px', '32px', '32px']);
    expect(cardAudit.innerRadii).toEqual(['26px', '26px', '26px', '26px']);
    expect(cardAudit.spacingIssues).toEqual([]);
    expect(cardAudit.neighborConflicts).toEqual([]);
    expect(cardAudit.lowContrast).toEqual([]);

    // 3. Pressing next 4 times steps through all 4 members and returns to the first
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

    // 4. Arrow keys change the active card
    await page.getByTestId('team-card-iseoluwa').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('02 / 04');
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('team-carousel-counter')).toHaveText('01 / 04');

    // 5. Dragging changes the active card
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

  test('desktop clarity at 1280, 1440, and 1920px: 3 central cards fit inside viewport with filter:none, and cards beyond them have 0 < blur <= 1.5px; mobile at 390px: active card is centred with filter:none, neighbours peek with 0 < blur <= 1.5px, and outer radius is 28px under 340px card width', async ({
    page,
  }) => {
    // 1. Desktop clarity across 1280, 1440, and 1920 px
    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/about');
      await page.locator('#the-team').scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);

      const desktopCheck = await page.evaluate(() => {
        const vw = window.innerWidth;
        // Center active card is slot 4 (copy 1 iseoluwa), left neighbour is slot 3 (copy 0 jessica), right neighbour is slot 5 (copy 1 daniel)
        // Cards beyond them are slot 2 (copy 0 maleek, distance 2) and slot 6 (copy 1 maleek, distance 2)
        const centerSlot = document.querySelector<HTMLElement>('[data-carousel-slot="4"]');
        const leftSlot = document.querySelector<HTMLElement>('[data-carousel-slot="3"]');
        const rightSlot = document.querySelector<HTMLElement>('[data-carousel-slot="5"]');
        const farSlot = document.querySelector<HTMLElement>('[data-carousel-slot="6"]');

        if (!centerSlot || !leftSlot || !rightSlot || !farSlot) return null;

        const centerVisual = centerSlot.querySelector<HTMLElement>('[data-distance="0"]');
        const leftVisual = leftSlot.querySelector<HTMLElement>('[data-distance="1"]');
        const rightVisual = rightSlot.querySelector<HTMLElement>('[data-distance="1"]');
        const farVisual = farSlot.querySelector<HTMLElement>('[data-distance="2"]');

        if (!centerVisual || !leftVisual || !rightVisual || !farVisual) return null;

        const cRect = centerSlot.getBoundingClientRect();
        const lRect = leftSlot.getBoundingClientRect();
        const rRect = rightSlot.getBoundingClientRect();

        const farFilter = window.getComputedStyle(farVisual).filter;
        const blurMatch = farFilter.match(/blur\(([0-9.]+)px\)/);
        const farBlurPx = blurMatch ? parseFloat(blurMatch[1]!) : 0;

        return {
          vw,
          activeCenterDelta: Math.abs(cRect.left + cRect.width / 2 - vw / 2),
          threeFitInViewport: lRect.left >= 0 && rRect.right <= vw,
          noOverlap: lRect.right <= cRect.left && cRect.right <= rRect.left,
          centerFilter: window.getComputedStyle(centerVisual).filter,
          leftFilter: window.getComputedStyle(leftVisual).filter,
          rightFilter: window.getComputedStyle(rightVisual).filter,
          farFilter,
          farBlurPx,
        };
      });

      expect(desktopCheck, `Missing elements at ${width}px`).not.toBeNull();
      expect(desktopCheck!.activeCenterDelta).toBeLessThanOrEqual(4);
      expect(desktopCheck!.threeFitInViewport, `3 cards did not fit at ${width}px`).toBe(true);
      expect(desktopCheck!.noOverlap).toBe(true);
      expect(desktopCheck!.centerFilter).toBe('none');
      expect(desktopCheck!.leftFilter).toBe('none');
      expect(desktopCheck!.rightFilter).toBe('none');
      expect(desktopCheck!.farBlurPx).toBeGreaterThan(0);
      expect(desktopCheck!.farBlurPx).toBeLessThanOrEqual(1.5);
    }

    // 2. Mobile (390px wide -> card width is min(78vw, 340px) = 304.2px < 340px, so outer radius is 28px and inner is 22px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');
    await page.locator('#the-team').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);

    const mobileCheck = await page.evaluate(() => {
      const vw = window.innerWidth;
      const activeCard = document.querySelector<HTMLElement>(
        '[data-testid="team-card-iseoluwa"]',
      );
      const activePortrait = document.querySelector<HTMLElement>(
        '[data-testid="team-card-portrait-iseoluwa"]',
      );
      const activeVisual = document.querySelector<HTMLElement>(
        '[data-testid="team-card-visual-iseoluwa"]',
      );
      const rightNeighborCard = document.querySelector<HTMLElement>(
        '[data-testid="team-card-daniel"]',
      );
      const rightNeighborVisual = document.querySelector<HTMLElement>(
        '[data-testid="team-card-visual-daniel"]',
      );
      const leftCloneSlot = document.querySelector<HTMLElement>('[data-carousel-slot="3"]');

      if (
        !activeCard ||
        !activePortrait ||
        !activeVisual ||
        !rightNeighborCard ||
        !rightNeighborVisual ||
        !leftCloneSlot
      ) {
        return null;
      }

      const activeRect = activeCard.getBoundingClientRect();
      const rightRect = rightNeighborCard.getBoundingClientRect();
      const leftRect = leftCloneSlot.getBoundingClientRect();

      const neighborFilter = window.getComputedStyle(rightNeighborVisual).filter;
      const blurMatch = neighborFilter.match(/blur\(([0-9.]+)px\)/);
      const neighborBlurPx = blurMatch ? parseFloat(blurMatch[1]!) : 0;

      return {
        cardWidth: activeRect.width,
        outerRadius: window.getComputedStyle(activeCard).borderTopLeftRadius,
        innerRadius: window.getComputedStyle(activePortrait).borderTopLeftRadius,
        activeCenterDelta: Math.abs(activeRect.left + activeRect.width / 2 - vw / 2),
        leftPeekingInside: leftRect.right > 4 && leftRect.left < 0,
        rightPeekingInside: rightRect.left < vw - 4 && rightRect.right > vw,
        activeFilter: window.getComputedStyle(activeVisual).filter,
        neighborFilter,
        neighborBlurPx,
      };
    });

    expect(mobileCheck).not.toBeNull();
    expect(mobileCheck!.cardWidth).toBeLessThan(340);
    expect(mobileCheck!.outerRadius).toBe('28px');
    expect(mobileCheck!.innerRadius).toBe('22px');
    expect(mobileCheck!.activeCenterDelta).toBeLessThanOrEqual(4);
    expect(mobileCheck!.leftPeekingInside).toBe(true);
    expect(mobileCheck!.rightPeekingInside).toBe(true);
    expect(mobileCheck!.activeFilter).toBe('none');
    expect(mobileCheck!.neighborBlurPx).toBeGreaterThan(0);
    expect(mobileCheck!.neighborBlurPx).toBeLessThanOrEqual(1.5);
  });

  test('menu overlay in light mode and dark mode has an opaque surface, re-themes header controls to match, and passes >= 4.5:1 contrast on every link, label, and control', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');

    for (const mode of ['light', 'dark'] as const) {
      if (mode === 'dark') {
        // Close menu first if open, toggle theme, then reopen
        const isOpen = await page
          .locator('#header-menu-toggle')
          .getAttribute('aria-expanded');
        if (isOpen === 'true') {
          await page.locator('#header-menu-toggle').click();
        }
        await page.locator('#theme-toggle-button').click();
        await page.waitForTimeout(450);
      }

      await page.locator('#header-menu-toggle').click();
      await expect(page.locator('#global-menu-overlay')).toHaveAttribute(
        'aria-hidden',
        'false',
      );
      await page.waitForTimeout(350);

      const menuAudit = await page.evaluate(() => {
        const parseRgba = (str: string): [number, number, number, number] => {
          const nums = str.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0, 0, 0, 1];
          return [nums[0] ?? 0, nums[1] ?? 0, nums[2] ?? 0, nums[3] ?? 1];
        };
        const lum = ([r, g, b]: [number, number, number]) => {
          const f = (v: number) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const contrast = (a: string, b: string) => {
          const [r1, g1, b1] = parseRgba(a);
          const [r2, g2, b2] = parseRgba(b);
          const l1 = lum([r1, g1, b1]);
          const l2 = lum([r2, g2, b2]);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };
        const getEffectiveBg = (el: HTMLElement | null, fallbackBg: string): string => {
          let curr = el;
          while (curr) {
            const bg = window.getComputedStyle(curr).backgroundColor;
            const [, , , alpha] = parseRgba(bg);
            if (bg && bg !== 'transparent' && alpha > 0.9) return bg;
            curr = curr.parentElement;
          }
          return fallbackBg;
        };

        const overlay = document.getElementById('global-menu-overlay')!;
        const header = document.querySelector<HTMLElement>('header')!;
        const overlayStyle = window.getComputedStyle(overlay);
        const headerStyle = window.getComputedStyle(header);
        const [, , , overlayAlpha] = parseRgba(overlayStyle.backgroundColor);
        const [, , , headerAlpha] = parseRgba(headerStyle.backgroundColor);

        const lowContrast: string[] = [];

        // Check every link, label, and text node inside the menu overlay
        const overlayTargets = Array.from(
          overlay.querySelectorAll<HTMLElement>('a, p, span, button'),
        );
        for (const el of overlayTargets) {
          if (el.classList.contains('sr-only')) continue;
          const text = el.textContent?.trim() ?? '';
          if (!text) continue;
          const cs = window.getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const bg = getEffectiveBg(el, overlayStyle.backgroundColor);
          const ratio = contrast(cs.color, bg);
          if (ratio < 4.5) {
            lowContrast.push(
              `overlay "${text.slice(0, 28)}": ratio=${ratio.toFixed(2)} (color=${cs.color}, bg=${bg})`,
            );
          }
        }

        // Check every header control while the menu overlay is open
        const headerTargets = Array.from(
          header.querySelectorAll<HTMLElement>('a, button, span'),
        );
        for (const el of headerTargets) {
          const text = el.textContent?.trim() ?? '';
          const ariaLabel = el.getAttribute('aria-label') ?? '';
          if (!text && !ariaLabel) continue;
          const cs = window.getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const bg = getEffectiveBg(el, headerStyle.backgroundColor);
          const ratio = contrast(cs.color, bg);
          if (ratio < 4.5) {
            lowContrast.push(
              `header "${(text || ariaLabel).slice(0, 28)}": ratio=${ratio.toFixed(2)} (color=${cs.color}, bg=${bg})`,
            );
          }
        }

        return {
          overlayBg: overlayStyle.backgroundColor,
          overlayAlpha,
          overlayBackdropFilter: overlayStyle.backdropFilter,
          headerBg: headerStyle.backgroundColor,
          headerAlpha,
          headerBackdropFilter: headerStyle.backdropFilter,
          headerInk: headerStyle.color,
          overlayInk: overlayStyle.color,
          lowContrast,
        };
      });

      expect(menuAudit.overlayAlpha).toBe(1);
      expect(menuAudit.headerAlpha).toBe(1);
      expect(['none', '']).toContain(menuAudit.overlayBackdropFilter);
      expect(['none', '']).toContain(menuAudit.headerBackdropFilter);
      expect(menuAudit.headerBg).toBe(menuAudit.overlayBg);
      expect(menuAudit.headerInk).toBe(menuAudit.overlayInk);
      expect(menuAudit.lowContrast, `Low contrast in ${mode} mode`).toEqual([]);
    }
  });

  test('tapping active card opens dialog[open], portrait has 26px inner radius and is left of text at 1440px and stacked at 390px, dialog has zero filter/backdrop-filter, founder dialog has portfolio link, and Escape restores focus to the card', async ({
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

    // Verify 2-column layout at 1440px: portrait's right edge is left of the text column and radius is 26px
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
      const portraitRadius = window.getComputedStyle(portrait).borderTopLeftRadius;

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
        portraitRadius,
        filterViolations,
      };
    });

    expect(desktopDialogLayout).not.toBeNull();
    expect(desktopDialogLayout!.portraitRadius).toBe('26px');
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
