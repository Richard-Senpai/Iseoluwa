import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { Reveal } from '@/components/motion/Reveal';
import { LEARN_CONTENT } from '@/features/learn/learn.content';

/**
 * Academy Section 2: What we plan to teach (`src/features/learn/sections/LearnPlanned.tsx`, Prompt Part 3.2):
 * - Mono label `01 / PLANNED`
 * - Headline: "Three areas, one standard."
 * - Three rows separated by hairlines: Branding, Web, Marketing, each with mono number, Display L title,
 *   one-line description, and small `PLANNED` tag.
 * - Mono note beneath: "Topics may change as we build."
 */
export function LearnPlanned() {
  const { planned } = LEARN_CONTENT;

  return (
    <section
      id="academy-planned"
      data-testid="academy-planned-section"
      className="border-t border-line py-[var(--section-pad-y)]"
    >
      <Container className="space-y-12 md:space-y-16">
        <div className="space-y-4">
          <Label>{planned.sectionLabel}</Label>
          <SplitReveal as="h2" className="text-display-l text-ink">
            {planned.headline}
          </SplitReveal>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {planned.topics.map((topic, idx) => (
            <Reveal key={topic.number} delay={idx * 0.06}>
              <div className="grid grid-cols-1 items-baseline gap-4 py-8 md:grid-cols-12 md:py-12">
                <div className="flex items-baseline gap-6 md:col-span-5">
                  <span className="text-label-mono text-ink-muted">{topic.number}</span>
                  <h3 className="text-display-l text-ink">{topic.title}</h3>
                </div>

                <div className="md:col-span-5">
                  <p className="text-body-l text-ink-muted">{topic.description}</p>
                </div>

                <div className="flex md:col-span-2 md:justify-end">
                  <span className="text-label-mono rounded-pill border border-line bg-surface px-3 py-1 text-ink-muted">
                    {topic.tag}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="text-label-mono text-ink-muted">{planned.note}</p>
      </Container>
    </section>
  );
}
