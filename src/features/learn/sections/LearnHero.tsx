'use client';

import type { MouseEvent } from 'react';
import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { Button } from '@/components/ui/Button';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { Reveal } from '@/components/motion/Reveal';
import { LEARN_CONTENT } from '@/features/learn/learn.content';

/**
 * Academy Section 1: Hero (`src/features/learn/sections/LearnHero.tsx`, Prompt Part 3.2):
 * - Mono label `ISÉOLUWA ACADEMY`
 * - Headline (Display XL): "Learn the craft behind great brands, websites, and marketing."
 * - Body L text: "We are building a place to share what we know: practical, plain-language lessons from the team at Iséoluwa. It is coming soon."
 * - Mono status line with status dot: `IN THE PIPELINE`
 * - Primary button "Join the waitlist" (scrolls smoothly to `#academy-waitlist`)
 */
export function LearnHero() {
  const { hero } = LEARN_CONTENT;

  const handleScrollToWaitlist = (
    event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
  ) => {
    event.preventDefault();
    const target = document.getElementById('academy-waitlist');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      const emailInput = document.getElementById('academy-waitlist-email');
      emailInput?.focus({ preventScroll: true });
    }
  };

  return (
    <section
      id="academy-hero"
      data-testid="academy-hero-section"
      className="pt-32 pb-20 md:pt-40 md:pb-28"
    >
      <Container className="space-y-10 md:space-y-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <Label>{hero.sectionLabel}</Label>
          <Label withStatusDot muted={false}>
            {hero.statusLabel}
          </Label>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-9">
            <SplitReveal as="h1" triggerOnLoad className="text-display-xl text-ink">
              {hero.headline}
            </SplitReveal>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7" delay={0.08}>
            <p className="text-body-l max-w-[58ch] text-ink-muted">{hero.body}</p>
          </Reveal>

          <Reveal className="lg:col-span-5 lg:flex lg:justify-end" delay={0.14}>
            <Button
              type="button"
              variant="primary"
              icon="arrow_downward"
              onClick={handleScrollToWaitlist}
            >
              {hero.primaryCtaLabel}
            </Button>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
