'use client';

import type { MouseEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Media } from '@/components/media/Media';
import { TEAM_CARDS_CONTENT } from '@/content/team';
import type { TeamCardTheme, TeamMember } from '@/types/team';
import { cn } from '@/lib/utils';

export interface TeamCardProps {
  member: TeamMember;
  theme: TeamCardTheme;
  isActive: boolean;
  isClone?: boolean;
  priority?: boolean;
  onCardClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onMouseEnterCard?: () => void;
  onMouseLeaveCard?: () => void;
}

const THEME_CLASS_MAP: Record<TeamCardTheme, string> = {
  white: 'team-theme-white',
  black: 'team-theme-black',
  'dark-green': 'team-theme-dark-green',
};

/**
 * Computes 2-letter uppercase initials for the flat `--surface` fallback block
 * if a member's portrait is missing (Prompt Section 3.6 — never a generated face).
 */
export function getMemberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IS';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  const first = parts[0]![0] ?? '';
  const last = parts[parts.length - 1]![0] ?? '';
  return `${first}${last}`.toUpperCase();
}

/**
 * Team Profile Card (`src/features/about/components/TeamCard.tsx`, Restyle Prompt Part 1):
 * - Outer card with 6px frame (`--card-frame: 6px`), large rounded corners (32px outer, 26px inner;
 *   28px / 22px on cards under 340px wide), hairline border (`--card-border`), and soft wide shadow (`--card-shadow`).
 * - 4:5 portrait filling the card inside the frame using each member's `focalPoint`, scaling slightly (`1.03`) on hover.
 * - Bottom scrim covering the lower 50% of the portrait, fading smoothly from transparent to the card's
 *   theme colour (`--card-scrim`, >= 90% opaque behind all text so text contrast is always >= 4.5:1).
 * - Text inset 18px (`--card-inset: 18px`) from the photo's left, right, and bottom edges:
 *   1. Name row: Aeonik Medium (`font-medium`), 24px mobile / 26px desktop, tight tracking, with a 20px
 *      outlined `verified` badge (`--card-badge`: `--green-deep` on white, `--green-signal` on black & dark-green).
 *   2. Role line: Aeonik Regular, 14–15px, muted text (`--ink-muted`), 1–2 lines at most.
 *   3. Bottom row: mono counter (`01`, `02`, etc., IBM Plex Mono, 11px, muted) on the left;
 *      soft decorative pill (`View profile` + 18px `add` icon, 44px height, 18px horizontal padding) on the right.
 */
export function TeamCard({
  member,
  theme,
  isActive,
  isClone = false,
  priority = false,
  onCardClick,
  onMouseEnterCard,
  onMouseLeaveCard,
}: TeamCardProps) {
  const objectPosition = `${Math.round(member.portrait.focalPoint.x * 100)}% ${Math.round(member.portrait.focalPoint.y * 100)}%`;
  const hasPortrait = Boolean(member.portrait.src);

  return (
    <button
      type="button"
      tabIndex={isClone ? -1 : 0}
      aria-label={`${TEAM_CARDS_CONTENT.openProfileAriaPrefix} ${member.name}, ${member.role}`}
      data-testid={isClone ? `team-card-clone-${member.id}` : `team-card-${member.id}`}
      data-member-id={member.id}
      data-theme={theme}
      data-active={isActive ? 'true' : 'false'}
      data-cursor={isActive ? 'open' : 'drag'}
      onClick={onCardClick}
      onMouseEnter={onMouseEnterCard}
      onMouseLeave={onMouseLeaveCard}
      className={cn(
        'team-card group relative block aspect-[4/5] w-full overflow-hidden text-left transition-shadow duration-300 select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-accent',
        THEME_CLASS_MAP[theme],
      )}
    >
      {/* Inner 4:5 portrait frame (6px inside card edge, 26px radius or 22px under 340px card width) */}
      <div
        data-flip-id={!isClone ? `team-portrait-${member.id}` : undefined}
        data-testid={!isClone ? `team-card-portrait-${member.id}` : undefined}
        className="team-card-portrait relative h-full w-full overflow-hidden bg-surface"
      >
        {hasPortrait ? (
          <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
            <Media
              type="image"
              src={member.portrait.src}
              alt={member.portrait.alt}
              aspectRatio="4/5"
              priority={priority}
              loading={priority ? undefined : 'eager'}
              blurDataURL={member.portrait.blurDataURL}
              objectPosition={objectPosition}
              sizes="(max-width: 768px) 78vw, (max-width: 1280px) 34vw, 400px"
              className="h-full w-full rounded-none"
            />
          </div>
        ) : (
          <div
            role="img"
            aria-label={member.portrait.alt}
            data-testid={!isClone ? `team-card-initials-${member.id}` : undefined}
            className="flex h-full w-full items-center justify-center bg-surface text-ink"
          >
            <span className="font-sans text-4xl font-medium tracking-[-0.03em]">
              {getMemberInitials(member.name)}
            </span>
          </div>
        )}

        {/* Bottom 50% gradient scrim into the card's theme colour (no backdrop-filter, no glass) */}
        <div
          aria-hidden="true"
          data-testid={!isClone ? `team-card-scrim-${member.id}` : undefined}
          style={{ background: 'var(--card-scrim)' }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
        />

        {/* Text content sitting on the opaque end of the scrim with 18px inset (--card-inset) */}
        <div
          data-testid={!isClone ? `team-card-panel-${member.id}` : undefined}
          className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-transparent px-[var(--card-inset)] pb-[var(--card-inset)] text-ink"
        >
          {/* Name row + Verified badge */}
          <div className="flex items-center gap-1.5">
            <p
              data-testid={!isClone ? `team-card-name-${member.id}` : undefined}
              className="truncate font-sans text-[24px] leading-[1.15] font-medium tracking-[-0.025em] text-ink lg:text-[26px]"
            >
              {member.name}
            </p>
            <span
              aria-hidden="true"
              data-testid={!isClone ? `team-card-badge-${member.id}` : undefined}
              style={{ color: 'var(--card-badge)' }}
              className="inline-flex shrink-0 items-center"
            >
              <Icon name="verified" size={20} />
            </span>
          </div>

          {/* Role line (Aeonik Regular, 14–15px, muted text colour, 1–2 lines at most) */}
          <p
            data-testid={!isClone ? `team-card-role-${member.id}` : undefined}
            className="mt-1 line-clamp-2 font-sans text-[14px] leading-[1.35] font-normal text-ink-muted lg:text-[15px]"
          >
            {member.role}
          </p>

          {/* Bottom row: mono counter on the left, decorative "View profile +" soft pill on the right */}
          <div className="mt-3.5 flex items-center justify-between gap-3">
            <span
              data-testid={!isClone ? `team-card-counter-${member.id}` : undefined}
              className="font-mono text-[11px] leading-[1.3] font-medium tracking-[0.04em] text-ink-muted uppercase"
            >
              {member.orderNumber}
            </span>

            <span
              aria-hidden="true"
              data-testid={!isClone ? `team-card-pill-${member.id}` : undefined}
              style={{
                boxShadow: 'var(--card-pill-shadow)',
              }}
              className="inline-flex h-[44px] shrink-0 items-center gap-1.5 rounded-[999px] bg-[var(--card-pill-bg)] px-[18px] font-sans text-[14px] leading-none font-medium text-[var(--card-pill-ink)] transition-[background-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:bg-[var(--card-pill-bg-hover)]"
            >
              <span>{TEAM_CARDS_CONTENT.viewProfileLabel}</span>
              <Icon name="add" size={18} />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
