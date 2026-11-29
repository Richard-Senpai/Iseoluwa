'use client';

import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { Button } from '@/components/ui/Button';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { SurfaceTransition } from '@/components/motion/SurfaceTransition';
import { LEARN_CONTENT } from '@/features/learn/learn.content';

/**
 * Academy Section 4: Closing line with Rising Tide footer transition (`src/features/learn/sections/LearnClosing.tsx`, Prompt Part 3.2):
 * - Headline: "In the meantime, see how we work."
 * - Buttons: "See our work" (`/work`) and "Start a project" (`/contact`).
 * - Uses `SurfaceTransition` into the existing global footer (no flowing/drawing lines).
 */
export function LearnClosing() {
  const { closing } = LEARN_CONTENT;

  return (
    <SurfaceTransition className="relative z-10 border-t border-line">
      <section
        id="academy-closing"
        data-testid="academy-closing-section"
        className="relative isolate pt-[clamp(96px,16vh,200px)] pb-[clamp(128px,24vh,280px)]"
      >
        <Container className="relative z-10 space-y-10 md:space-y-14">
          <div className="space-y-6">
            <Label>{closing.sectionLabel}</Label>
            <SplitReveal as="h2" className="text-display-xl max-w-[20ch] text-balance text-ink">
              {closing.headline}
            </SplitReveal>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button href={closing.primaryCta.href} variant="primary">
              {closing.primaryCta.label}
            </Button>
            <Button
              href={closing.secondaryCta.href}
              variant="secondary"
              icon="arrow_outward"
            >
              {closing.secondaryCta.label}
            </Button>
          </div>
        </Container>
      </section>
    </SurfaceTransition>
  );
}
