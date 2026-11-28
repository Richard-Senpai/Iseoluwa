'use client';

import { useRef } from 'react';
import { ScrollTrigger, useGSAP } from '@/lib/animation/gsap';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/utils';

export interface ScrollTextProps {
  text: string;
  className?: string;
}

/**
 * Reusable `ScrollText` motion component:
 * Words light up word by word as the visitor scrolls: unlit words in `--ink-muted`,
 * lit words in `--ink` (colour change, never partial opacity or blur), and every word
 * fully `--ink` at the end. Reversible when scrolling up; renders all words in `--ink`
 * with reduced motion or no JavaScript.
 */
export function ScrollText({ text, className }: ScrollTextProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { shouldSimplifyMotion } = useMotionPreference();

  const words = text.trim().split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el || shouldSimplifyMotion) return;

      const wordEls = Array.from(el.querySelectorAll<HTMLElement>('.scroll-word'));
      if (wordEls.length === 0) return;

      const applyWordColors = (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        const litCount =
          clamped >= 1
            ? wordEls.length
            : clamped <= 0
              ? 0
              : Math.min(wordEls.length, Math.ceil(clamped * wordEls.length));

        wordEls.forEach((node, idx) => {
          const isLit = idx < litCount;
          node.dataset.lit = isLit ? 'true' : 'false';
          if (isLit) {
            node.classList.add('text-ink');
            node.classList.remove('text-ink-muted');
          } else {
            node.classList.add('text-ink-muted');
            node.classList.remove('text-ink');
          }
        });
      };

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 82%',
        end: 'bottom 45%',
        scrub: true,
        onUpdate: (self) => {
          applyWordColors(self.progress);
        },
      });

      applyWordColors(trigger.progress);

      return () => {
        trigger.kill();
        wordEls.forEach((node) => {
          node.dataset.lit = 'true';
          node.classList.add('text-ink');
          node.classList.remove('text-ink-muted');
        });
      };
    },
    { scope: containerRef, dependencies: [shouldSimplifyMotion, text] },
  );

  return (
    <p ref={containerRef} className={cn('text-display-l text-ink', className)}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          data-lit="true"
          className="scroll-word inline-block text-ink transition-colors duration-150"
        >
          {word}
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </p>
  );
}

