'use client';

import { useMemo, useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { Reveal } from '@/components/motion/Reveal';
import { CardCarousel } from '@/components/motion/CardCarousel';
import { TEAM, TEAM_CARDS_CONTENT, assignTeamCardThemes } from '@/content/team';
import { ABOUT_CONTENT } from '@/features/about/about.content';
import { TeamCard } from '@/features/about/components/TeamCard';
import { TeamDialog } from '@/features/about/components/TeamDialog';
import { track } from '@/lib/analytics';
import type { TeamMemberId } from '@/types/team';

/**
 * Section 3: The Team (`src/features/about/sections/TheTeam.tsx`, Cleanup Prompt Part 3):
 * - Mono label `02 / THE TEAM`.
 * - Headline (Display L): "Meet the people behind Iséoluwa."
 * - Body L line beneath: "Swipe through the team, and tap a card to read more."
 * - Full-width edge-to-edge levitating `CardCarousel` with `TeamCard` items (white, black, dark-green).
 * - Under the carousel: mono counter `01 / 04`, previous/next buttons (`arrow_back`, `arrow_forward`),
 *   and `DRAG OR SWIPE` hint.
 * - Native `<dialog>` profile pop-up (`TeamDialog`) with GSAP `Flip` portrait zoom.
 * - Normal vertical scrolling only (never pinned).
 * - No-JavaScript fallback: simple wrapping grid of cards with each member's full bio beneath.
 */
export function TheTeam() {
  const { teamSection } = ABOUT_CONTENT;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [openMemberId, setOpenMemberId] = useState<TeamMemberId | null>(null);

  const themes = useMemo(() => assignTeamCardThemes(TEAM.length), []);

  return (
    <section
      id="the-team"
      data-testid="about-team-section"
      className="relative overflow-x-clip border-t border-line py-[var(--section-pad-y)]"
    >
      <Container className="space-y-6 md:space-y-8">
        <Label>{teamSection.sectionLabel}</Label>
        <div className="max-w-[26ch] space-y-4">
          <SplitReveal as="h2" className="text-display-l text-ink">
            {teamSection.headline}
          </SplitReveal>
          <Reveal delay={0.08}>
            <p className="text-body-l text-ink-muted">{teamSection.body}</p>
          </Reveal>
        </div>
      </Container>

      {/* Full-width edge-to-edge levitating card carousel */}
      <div className="mt-8 md:mt-12">
        <CardCarousel
          items={TEAM}
          getKey={(member) => member.id}
          activeIndex={activeIndex}
          onActiveIndexChange={(nextIdx, direction) => {
            setActiveIndex(nextIdx);
            track('team_carousel_swiped', {
              direction,
              memberId: TEAM[nextIdx]?.id,
              index: nextIdx,
            });
          }}
          onActiveCardOpen={(member) => {
            setOpenMemberId(member.id);
            track('team_card_opened', { memberId: member.id });
          }}
          getLiveAnnouncement={(member, idx, total) =>
            `${member.name}, ${member.role}, ${idx + 1} of ${total}`
          }
          ariaLabel={teamSection.carouselAriaLabel}
          prevAriaLabel={teamSection.prevAriaLabel}
          nextAriaLabel={teamSection.nextAriaLabel}
          dragHint={teamSection.dragHint}
          cursorDragLabel={teamSection.cursorDragLabel}
          cursorOpenLabel={teamSection.cursorOpenLabel}
          renderCard={({
            item,
            index,
            isActive,
            isClone,
            priority,
            onCardClick,
            onMouseEnterCard,
            onMouseLeaveCard,
          }) => (
            <TeamCard
              member={item}
              theme={themes[index] ?? 'white'}
              isActive={isActive}
              isClone={isClone}
              priority={priority}
              onCardClick={onCardClick}
              onMouseEnterCard={onMouseEnterCard}
              onMouseLeaveCard={onMouseLeaveCard}
            />
          )}
        />
      </div>

      {/* Server-rendered native <dialog> profiles for all team members */}
      <TeamDialog
        members={TEAM}
        themes={themes}
        openMemberId={openMemberId}
        onClose={() => setOpenMemberId(null)}
        onNavigateMember={(nextId) => {
          const nextIdx = TEAM.findIndex((m) => m.id === nextId);
          if (nextIdx >= 0) {
            setActiveIndex(nextIdx);
          }
          setOpenMemberId(nextId);
        }}
      />

      {/* No-JavaScript fallback: simple wrapping grid showing each card and full bio */}
      <noscript>
        <div className="mx-auto mt-12 max-w-[1440px] px-[var(--page-margin)]">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, index) => (
              <article
                key={member.id}
                className="space-y-4 rounded-[12px] border border-line bg-surface p-4"
              >
                <TeamCard
                  member={member}
                  theme={themes[index] ?? 'white'}
                  isActive
                />
                <div className="space-y-3 pt-2">
                  <p className="text-label-mono text-ink-muted">{member.sectionLabel}</p>
                  {member.bio.map((paragraph, pIdx) => (
                    <p key={pIdx} className="text-body text-ink">
                      {paragraph}
                    </p>
                  ))}
                  <p className="text-label-mono pt-1 text-ink-muted">
                    {TEAM_CARDS_CONTENT.focusHeadingLabel}: {member.focus.join(' \u2022 ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </noscript>
    </section>
  );
}
