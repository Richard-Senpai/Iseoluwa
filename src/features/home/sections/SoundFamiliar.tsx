'use client';

import { useEffect, useRef, useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { SectionDivider } from '@/components/ui/SectionDivider';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { ScrollTrigger, useGSAP } from '@/lib/animation/gsap';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { HOME_CONTENT } from '@/features/home/home.content';
import { cn } from '@/lib/utils';

/**
 * Section 3: "Sound familiar?" (Cleanup Prompt Part 1.2)
 * - Section label: 01 / THE PROBLEM
 * - Headline: Sound familiar?
 * - Four problem lines: each problem line turns to `--ink-muted` and gets a plain, static
 *   CSS strike-through (`text-decoration: line-through`, 2px, in the muted colour) at the
 *   moment it scrolls past the middle of the screen (an instant class change, no drawing animation, no green).
 * - With reduced motion and no JavaScript, shown already struck through.
 * - Closing statement appears at full `--ink`.
 */
export function SoundFamiliar() {
  const { soundFamiliar } = HOME_CONTENT;
  const sectionRef = useRef<HTMLElement | null>(null);
  const { shouldSimplifyMotion } = useMotionPreference();

  // Default to all struck through on SSR / no-JS so no-JS visitors see them already struck through.
  const [struckRows, setStruckRows] = useState<boolean[]>(() =>
    soundFamiliar.problems.map(() => true),
  );

  useEffect(() => {
    if (shouldSimplifyMotion) {
      setStruckRows(soundFamiliar.problems.map(() => true));
    }
  }, [shouldSimplifyMotion, soundFamiliar.problems]);

  useGSAP(
    () => {
      const sectionEl = sectionRef.current;
      if (!sectionEl || shouldSimplifyMotion) return;

      const rows = Array.from(
        sectionEl.querySelectorAll<HTMLElement>('[data-testid^="problem-row-"]'),
      );

      const syncRows = () => {
        const viewportMid = window.innerHeight * 0.5;
        setStruckRows(
          rows.map((row) => {
            const rect = row.getBoundingClientRect();
            const rowCenter = rect.top + rect.height * 0.5;
            return rowCenter <= viewportMid;
          }),
        );
      };

      syncRows();

      const triggers = rows.map((row, idx) =>
        ScrollTrigger.create({
          trigger: row,
          start: 'center 50%',
          onEnter: () => {
            setStruckRows((prev) => {
              if (prev[idx] === true) return prev;
              const next = [...prev];
              next[idx] = true;
              return next;
            });
          },
          onLeaveBack: () => {
            setStruckRows((prev) => {
              if (prev[idx] === false) return prev;
              const next = [...prev];
              next[idx] = false;
              return next;
            });
          },
        }),
      );

      return () => {
        triggers.forEach((t) => t.kill());
      };
    },
    { scope: sectionRef, dependencies: [shouldSimplifyMotion, soundFamiliar.problems.length] },
  );

  return (
    <section
      ref={sectionRef}
      id="problem"
      className="border-t border-line py-[var(--section-pad-y)]"
    >
      <Container className="space-y-12 md:space-y-16">
        <div className="space-y-4">
          <Label>{soundFamiliar.sectionLabel}</Label>
          <SplitReveal as="h2" className="text-display-l text-ink">
            {soundFamiliar.headline}
          </SplitReveal>
        </div>

        <div className="space-y-16 md:space-y-24">
          <div>
            <SectionDivider />
            <ul className="divide-y divide-line">
              {soundFamiliar.problems.map((problem, idx) => {
                const number = String(idx + 1).padStart(2, '0');
                const isStruck = shouldSimplifyMotion || (struckRows[idx] ?? true);

                return (
                  <li
                    key={problem}
                    data-testid={`problem-row-${idx}`}
                    data-struck={isStruck ? 'true' : 'false'}
                    className="flex items-baseline gap-6 py-8 md:gap-12 md:py-12"
                  >
                    <span className="text-label-mono shrink-0 text-ink-muted">{number}</span>
                    <p
                      className={cn(
                        'text-heading-m flex-1',
                        isStruck
                          ? 'text-ink-muted line-through decoration-[var(--ink-muted)] decoration-2'
                          : 'text-ink no-underline',
                      )}
                    >
                      {problem}
                    </p>
                  </li>
                );
              })}
            </ul>
            <SectionDivider />
          </div>

          <div className="pt-4 md:pt-8">
            <p className="text-display-l max-w-[26ch] text-ink">
              {soundFamiliar.closingStatement}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

