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
  white: 'team-theme-white border border-line',
  black: 'team-theme-black border border-line',
  'dark-green': 'team-theme-dark-green border border-transparent',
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
 * Portrait card (`src/features/about/components/TeamCard.tsx`, Prompt Section 3.2):
 * - 4:5 aspect ratio with a thin themed frame (8px) around the portrait in the card's theme colour.
 * - Portrait fills the card inside the frame using the member's `focalPoint`.
 * - Solid overlay panel at the bottom inside the frame in the card's theme colour (no gradient, no transparency)
 *   with bold name (Aeonik Medium, 22–28px), uppercase mono role (11–12px), and `add` icon on the right.
 * - Corner radius 12px on the card (`rounded-[12px]`) and 8px on the panel (`rounded-[8px]`).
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
        'group relative block aspect-[4/5] w-full overflow-hidden rounded-[12px] p-2 text-left transition-shadow duration-200 select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-line-accent',
        THEME_CLASS_MAP[theme],
      )}
    >
      {/* Inner 4:5 portrait frame */}
      <div
        data-flip-id={!isClone ? `team-portrait-${member.id}` : undefined}
        data-testid={!isClone ? `team-card-portrait-${member.id}` : undefined}
        className="relative h-full w-full overflow-hidden rounded-[8px] bg-surface"
      >
        {hasPortrait ? (
          <Media
            type="image"
            src={member.portrait.src}
            alt={member.portrait.alt}
            aspectRatio="4/5"
            priority={priority}
            loading={priority ? undefined : 'eager'}
            blurDataURL={member.portrait.blurDataURL}
            objectPosition={objectPosition}
            sizes="(max-width: 768px) 78vw, (max-width: 1280px) 34vw, 380px"
            className="h-full w-full rounded-[8px]"
          />
        ) : (
          <div
            role="img"
            aria-label={member.portrait.alt}
            data-testid={!isClone ? `team-card-initials-${member.id}` : undefined}
            className="flex h-full w-full items-center justify-center rounded-[8px] bg-surface text-ink"
          >
            <span className="font-sans text-4xl font-medium tracking-[-0.03em]">
              {getMemberInitials(member.name)}
            </span>
          </div>
        )}

        {/* Solid bottom overlay panel inside the frame (solid bg-bg, no gradient, no transparency) */}
        <div
          data-testid={!isClone ? `team-card-panel-${member.id}` : undefined}
          className=" absolute right-2 bottom-2 left-2 flex items-center justify-between gap-3 rounded-[8px] bg-bg px-4 py-3.5 text-ink"
        >
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate font-sans text-[clamp(1.375rem,1.8vw,1.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-ink">
              {member.name}
            </p>
            <p className="truncate font-mono text-[11px] leading-[1.3] font-medium tracking-[0.04em] text-ink-muted uppercase md:text-[12px]">
              {member.role}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink transition-transform duration-200 group-hover:scale-105"
          >
            <Icon name="add" size={20} />
          </span>
        </div>
      </div>
    </button>
  );
}
