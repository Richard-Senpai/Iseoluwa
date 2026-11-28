'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/animation/gsap';
import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { ScrollText } from '@/components/motion/ScrollText';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { ABOUT_CONTENT } from '@/features/about/about.content';

/**
 * Section 2: The Name (`src/features/about/sections/TheName.tsx`, Cleanup Prompt Part 2.2)
 * Simple and clean in normal scrolling (no pin, no canvas, no media):
 * 1. Label `01 / THE NAME` and pronunciation line (`Pronounced ee-sheh-oh-loo-wah`).
 * 2. The word `iséoluwa` very large, splitting into `isé` (work.) and `oluwa` (the Lord.)
 *    with their meanings, then rejoining.
 * 3. The statement beneath, centred in the same column, lighting up word by word using
 *    `ScrollText` (`--ink-muted` -> `--ink`).
 */
export function TheName() {
  const { theName } = ABOUT_CONTENT;
  const splitTriggerRef = useRef<HTMLDivElement>(null);
  const leftPartRef = useRef<HTMLDivElement>(null);
  const rightPartRef = useRef<HTMLDivElement>(null);
  const leftMeaningRef = useRef<HTMLDivElement>(null);
  const rightMeaningRef = useRef<HTMLDivElement>(null);
  const { shouldSimplifyMotion } = useMotionPreference();

  useGSAP(
    () => {
      if (shouldSimplifyMotion || !splitTriggerRef.current) return;

      const leftEl = leftPartRef.current;
      const rightEl = rightPartRef.current;
      const leftMeaning = leftMeaningRef.current;
      const rightMeaning = rightMeaningRef.current;

      if (!leftEl || !rightEl || !leftMeaning || !rightMeaning) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: splitTriggerRef.current,
          start: 'top 70%',
          end: 'bottom 35%',
          scrub: 0.6,
        },
      });

      // Phase 1: Split apart and reveal meanings
      tl.fromTo(
        leftEl,
        { xPercent: 0 },
        { xPercent: -12, duration: 0.45, ease: 'power2.out' },
        0,
      )
        .fromTo(
          rightEl,
          { xPercent: 0 },
          { xPercent: 12, duration: 0.45, ease: 'power2.out' },
          0,
        )
        .fromTo(
          [leftMeaning, rightMeaning],
          { y: 10 },
          { y: 0, duration: 0.4, stagger: 0.08, ease: 'power2.out' },
          0.05,
        )
        // Phase 2: Rejoin smoothly
        .to(
          [leftEl, rightEl],
          { xPercent: 0, duration: 0.45, ease: 'power2.inOut' },
          0.6,
        );
    },
    { scope: splitTriggerRef, dependencies: [shouldSimplifyMotion] },
  );

  const [firstPart, secondPart] = theName.parts;

  return (
    <section
      id="the-name"
      className="relative overflow-x-clip border-t border-line py-[var(--section-pad-y)]"
    >
      <Container className="space-y-16 md:space-y-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Label>{theName.sectionLabel}</Label>
          <p className="text-label-mono text-ink-muted">{theName.pronunciation}</p>
        </div>

        {/* Split & rejoin wordmark ("isé means work. oluwa means the Lord.") */}
        <div
          ref={splitTriggerRef}
          data-testid="name-meaning-intro"
          className="border-b border-line py-10 md:py-16"
        >
          <div
            aria-label={theName.fullWordmark}
            className="flex flex-col items-center justify-center gap-8 md:flex-row md:items-baseline md:justify-center md:gap-6"
          >
            {/* Part 1: isé */}
            <div
              ref={leftPartRef}
              className="flex flex-col items-center text-center md:items-end md:text-right"
            >
              <span className="font-sans text-[clamp(3.75rem,9.5vw,8.5rem)] leading-[0.9] font-medium tracking-[-0.04em] text-ink">
                {firstPart.part}
              </span>
              <div
                ref={leftMeaningRef}
                className="mt-4 flex items-center gap-2 border-t border-line pt-3"
              >
                <span className="text-label-mono text-ink-muted">
                  {firstPart.meaningPrefix}
                </span>
                <span className="font-sans text-lg font-medium text-ink md:text-xl">
                  {firstPart.meaning}
                </span>
              </div>
            </div>

            {/* Subtle accent separator dot */}
            <span
              aria-hidden="true"
              className="hidden h-3 w-3 shrink-0 rounded-full bg-ink md:inline-block"
            />

            {/* Part 2: oluwa */}
            <div
              ref={rightPartRef}
              className="flex flex-col items-center text-center md:items-start md:text-left"
            >
              <span className="font-sans text-[clamp(3.75rem,9.5vw,8.5rem)] leading-[0.9] font-medium tracking-[-0.04em] text-ink">
                {secondPart.part}
              </span>
              <div
                ref={rightMeaningRef}
                className="mt-4 flex items-center gap-2 border-t border-line pt-3"
              >
                <span className="text-label-mono text-ink-muted">
                  {secondPart.meaningPrefix}
                </span>
                <span className="font-sans text-lg font-medium text-ink md:text-xl">
                  {secondPart.meaning}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Centred statement lighting up word by word */}
        <div
          data-testid="name-statement"
          className="mx-auto max-w-[38ch] py-4 text-center md:py-8"
        >
          <ScrollText
            text={theName.statement}
            className="text-center font-sans text-[clamp(1.5rem,3vw,2.75rem)] leading-[1.22] font-normal tracking-[-0.02em]"
          />
        </div>
      </Container>
    </section>
  );
}

