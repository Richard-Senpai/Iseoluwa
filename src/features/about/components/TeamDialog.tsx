'use client';

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Label } from '@/components/ui/Label';
import { Media } from '@/components/media/Media';
import { SITE_CONTENT } from '@/content/site';
import { TEAM_CARDS_CONTENT } from '@/content/team';
import { ABOUT_CONTENT } from '@/features/about/about.content';
import { getMemberInitials } from '@/features/about/components/TeamCard';
import { Flip, gsap } from '@/lib/animation/gsap';
import { MOTION } from '@/config/motion';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { track } from '@/lib/analytics';
import type { TeamCardTheme, TeamMember, TeamMemberId } from '@/types/team';
import { cn } from '@/lib/utils';

export interface TeamDialogProps {
  members: readonly TeamMember[];
  themes: readonly TeamCardTheme[];
  openMemberId: TeamMemberId | null;
  onClose: () => void;
  onNavigateMember: (nextId: TeamMemberId, direction: 'prev' | 'next') => void;
}

const DIALOG_THEME_CLASS: Record<TeamCardTheme, string> = {
  white: 'team-theme-white border border-line',
  black: 'team-theme-black border border-line',
  'dark-green': 'team-theme-dark-green border border-line',
};

interface PersonalLinkItem {
  network: string;
  label: string;
  href: string;
  icon: IconName;
}

function getPersonalLinks(member: TeamMember): PersonalLinkItem[] {
  const { links } = member;
  const items: PersonalLinkItem[] = [];

  if (links.portfolio && member.id !== 'iseoluwa') {
    items.push({
      network: 'portfolio',
      label: TEAM_CARDS_CONTENT.linkLabels.portfolio,
      href: links.portfolio,
      icon: 'arrow_outward',
    });
  }
  if (links.linkedin) {
    items.push({
      network: 'linkedin',
      label: TEAM_CARDS_CONTENT.linkLabels.linkedin,
      href: links.linkedin,
      icon: 'linkedin',
    });
  }
  if (links.instagram) {
    items.push({
      network: 'instagram',
      label: TEAM_CARDS_CONTENT.linkLabels.instagram,
      href: links.instagram,
      icon: 'instagram',
    });
  }
  if (links.x) {
    items.push({
      network: 'x',
      label: TEAM_CARDS_CONTENT.linkLabels.x,
      href: links.x,
      icon: 'x',
    });
  }
  if (links.github) {
    items.push({
      network: 'github',
      label: TEAM_CARDS_CONTENT.linkLabels.github,
      href: links.github,
      icon: 'github',
    });
  }
  if (links.behance) {
    items.push({
      network: 'behance',
      label: TEAM_CARDS_CONTENT.linkLabels.behance,
      href: links.behance,
      icon: 'arrow_outward',
    });
  }
  if (links.email) {
    items.push({
      network: 'email',
      label: TEAM_CARDS_CONTENT.linkLabels.email,
      href: `mailto:${links.email}`,
      icon: 'mail',
    });
  }
  return items;
}

/**
 * Native `<dialog>` profile pop-ups (`src/features/about/components/TeamDialog.tsx`, Prompt Section 3.5 & 3.6):
 * - Renders one native `<dialog>` per member in the server-rendered DOM so all names, roles, bios,
 *   focus tags, founder chapters, and notes are present in SSR HTML for search engines & screen readers.
 * - Opens the selected member's `<dialog>` via `showModal()` (native focus trap, Escape to close, inert background).
 * - Uses the same scoped theme as the card that was opened (`white`, `black`, or `dark-green`),
 *   with a solid 60% black scrim (`backdrop:bg-black/60`, zero backdrop blur, zero filter).
 * - Animates the portrait from the card into the dialog left column via GSAP `Flip` and reveals the
 *   right column with a short mask rise (`clearProps` on completion).
 */
export function TeamDialog({
  members,
  themes,
  openMemberId,
  onClose,
  onNavigateMember,
}: TeamDialogProps) {
  const { shouldSimplifyMotion } = useMotionPreference();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const dialogRefs = useRef<Record<string, HTMLDialogElement | null>>({});
  const activeIdRef = useRef<TeamMemberId | null>(null);
  const openerElementRef = useRef<HTMLElement | null>(null);

  const totalCountFormatted = String(members.length).padStart(2, '0');
  const { reachMe } = ABOUT_CONTENT.founderSection;

  // Lock page background scroll while a dialog is open
  useEffect(() => {
    if (!openMemberId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [openMemberId]);

  // Manage opening, switching, and closing native <dialog> elements + GSAP Flip
  useEffect(() => {
    const prevId = activeIdRef.current;
    const nextId = openMemberId;

    // 1. Capture opener button when transitioning from closed -> open
    if (!prevId && nextId) {
      const cardBtn = document.querySelector<HTMLElement>(
        `[data-testid="team-card-${nextId}"]`,
      );
      openerElementRef.current =
        cardBtn ?? (document.activeElement as HTMLElement | null);
    }

    // 2. Close previous dialog if open
    if (prevId && prevId !== nextId) {
      const prevDialog = dialogRefs.current[prevId];
      if (prevDialog && prevDialog.open) {
        prevDialog.close();
      }
    }

    // 3. Open next dialog
    if (nextId) {
      const nextDialog = dialogRefs.current[nextId];
      if (nextDialog) {
        // Capture card portrait Flip state before opening dialog
        const cardPortraitEl = document.querySelector<HTMLElement>(
          `[data-testid="team-card-portrait-${nextId}"]`,
        );
        const flipState =
          !shouldSimplifyMotion && !prevId && cardPortraitEl
            ? Flip.getState(cardPortraitEl)
            : null;

        if (!nextDialog.open) {
          if (typeof nextDialog.showModal === 'function') {
            nextDialog.showModal();
          } else {
            nextDialog.setAttribute('open', '');
          }
        }

        // Move focus to the close button inside the opened dialog
        const closeBtn = nextDialog.querySelector<HTMLElement>(
          `[data-testid="team-dialog-close-${nextId}"]`,
        );
        closeBtn?.focus();

        const dialogPortraitEl = nextDialog.querySelector<HTMLElement>(
          `[data-testid="team-dialog-portrait-${nextId}"]`,
        );
        const contentInnerEl = nextDialog.querySelector<HTMLElement>(
          `[data-testid="team-dialog-content-${nextId}"]`,
        );

        if (!shouldSimplifyMotion) {
          if (flipState && dialogPortraitEl) {
            Flip.from(flipState, {
              targets: dialogPortraitEl,
              duration: MOTION.cardCarousel.dialogFlipDuration,
              ease: MOTION.ease.reveal,
              scale: true,
              clearProps: 'transform,width,height',
            });
          }

          if (contentInnerEl) {
            gsap.fromTo(
              contentInnerEl,
              { y: 24 },
              {
                y: 0,
                duration: 0.48,
                ease: MOTION.ease.reveal,
                clearProps: 'transform',
              },
            );
          }
        }
      }
    } else if (prevId && !nextId) {
      // Returning focus to the card that opened the dialog
      const cardBtn =
        document.querySelector<HTMLElement>(
          `[data-testid="team-card-${prevId}"]`,
        ) ?? openerElementRef.current;
      cardBtn?.focus();
      openerElementRef.current = null;
    }

    activeIdRef.current = nextId;
  }, [openMemberId, shouldSimplifyMotion]);

  const handleCopyFounderEmail = async () => {
    try {
      await navigator.clipboard.writeText(reachMe.emailCta.email);
      setCopiedEmail(true);
      track('about_email_copied', { email: reachMe.emailCta.email });
      track('team_dialog_link_clicked', { memberId: 'iseoluwa', network: 'email_copy' });
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      window.location.href = `mailto:${reachMe.emailCta.email}`;
    }
  };

  const handleStepMember = (currentIndex: number, delta: -1 | 1) => {
    const total = members.length;
    const nextIndex = (currentIndex + delta + total) % total;
    const nextMember = members[nextIndex];
    if (!nextMember) return;
    const direction = delta < 0 ? 'prev' : 'next';
    track('team_dialog_navigated', {
      fromId: members[currentIndex]?.id,
      toId: nextMember.id,
      direction,
    });
    onNavigateMember(nextMember.id, direction);
  };

  const handleBackdropClick = (
    event: MouseEvent<HTMLDialogElement>,
    dialogEl: HTMLDialogElement | null,
  ) => {
    if (!dialogEl) return;
    if (event.target === dialogEl) {
      track('team_dialog_closed', { memberId: openMemberId ?? undefined, method: 'backdrop' });
      onClose();
    }
  };

  return (
    <>
      {members.map((member, index) => {
        const theme = themes[index] ?? 'white';
        const headingId = `team-dialog-title-${member.id}`;
        const counterLabel = `${String(index + 1).padStart(2, '0')} / ${totalCountFormatted}`;
        const objectPosition = `${Math.round(member.portrait.focalPoint.x * 100)}% ${Math.round(member.portrait.focalPoint.y * 100)}%`;
        const personalLinks = getPersonalLinks(member);
        const isFounder = member.id === 'iseoluwa';

        return (
          <dialog
            key={member.id}
            ref={(el) => {
              dialogRefs.current[member.id] = el;
            }}
            id={`team-dialog-${member.id}`}
            data-testid={`team-dialog-${member.id}`}
            data-theme={theme}
            aria-labelledby={headingId}
            onCancel={(e) => {
              e.preventDefault();
              track('team_dialog_closed', { memberId: member.id, method: 'escape' });
              onClose();
            }}
            onClick={(e) => handleBackdropClick(e, dialogRefs.current[member.id] ?? null)}
            className={cn(
              'm-0 h-dvh max-h-dvh w-screen max-w-none overflow-hidden rounded-none p-0 backdrop:bg-black/60 md:m-auto md:h-auto md:max-h-[88dvh] md:w-[min(92vw,1120px)] md:rounded-[16px]',
              DIALOG_THEME_CLASS[theme],
            )}
          >
            <div className="flex h-full max-h-dvh flex-col md:max-h-[88dvh]">
              {/* Sticky Top Navigation Bar: Counter + Prev/Next + Close */}
              <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-bg px-5 py-3.5 md:px-8 md:py-4">
                <div className="flex items-center gap-3">
                  <span
                    data-testid={`team-dialog-counter-${member.id}`}
                    className="text-label-mono text-ink"
                  >
                    {counterLabel}
                  </span>
                  <span aria-hidden="true" className="text-ink-muted">
                    ·
                  </span>
                  <span className="text-label-mono text-ink-muted">
                    {member.sectionLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid={`team-dialog-prev-${member.id}`}
                    aria-label={TEAM_CARDS_CONTENT.prevMemberLabel}
                    onClick={() => handleStepMember(index, -1)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink"
                  >
                    <Icon name="arrow_back" size={20} />
                  </button>

                  <button
                    type="button"
                    data-testid={`team-dialog-next-${member.id}`}
                    aria-label={TEAM_CARDS_CONTENT.nextMemberLabel}
                    onClick={() => handleStepMember(index, 1)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink"
                  >
                    <Icon name="arrow_forward" size={20} />
                  </button>

                  <button
                    type="button"
                    data-testid={`team-dialog-close-${member.id}`}
                    aria-label={TEAM_CARDS_CONTENT.closeDialogLabel}
                    onClick={() => {
                      track('team_dialog_closed', { memberId: member.id, method: 'button' });
                      onClose();
                    }}
                    className="ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-inverse-bg text-inverse-ink transition-transform hover:scale-105"
                  >
                    <Icon name="close" size={20} />
                  </button>
                </div>
              </div>

              {/* Scrollable Dialog Body: Stacked on mobile, 2 columns on tablet/desktop */}
              <div className="flex-1 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-12">
                  {/* Left Column (or Top on Mobile): 4:5 Portrait (26px inner radius matching TeamCard) */}
                  <div className="border-b border-line bg-surface p-4 md:col-span-5 md:border-r md:border-b-0 md:p-6">
                    <div
                      data-flip-id={`team-portrait-${member.id}`}
                      data-testid={`team-dialog-portrait-${member.id}`}
                      className="relative mx-auto h-[42dvh] max-h-[420px] w-full overflow-hidden rounded-[26px] bg-surface md:h-auto md:max-h-none md:aspect-[4/5]"
                    >
                      {member.portrait.src ? (
                        <Media
                          type="image"
                          src={member.portrait.src}
                          alt={member.portrait.alt}
                          aspectRatio="4/5"
                          blurDataURL={member.portrait.blurDataURL}
                          objectPosition={objectPosition}
                          sizes="(max-width: 768px) 92vw, 440px"
                          className="h-full w-full rounded-[26px]"
                        />
                      ) : (
                        <div
                          role="img"
                          aria-label={member.portrait.alt}
                          className="flex h-full w-full items-center justify-center rounded-[26px] bg-surface text-ink"
                        >
                          <span className="font-sans text-4xl font-medium">
                            {getMemberInitials(member.name)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column (or Bottom on Mobile): Description, Bio, Focus Tags, Founder Extras, Links */}
                  <div className="overflow-hidden p-6 md:col-span-7 md:p-10">
                    <div
                      data-testid={`team-dialog-content-${member.id}`}
                      className="space-y-8"
                    >
                      {/* Role label + Name (Display L bold) + Role (Body L) */}
                      <div className="space-y-3">
                        <Label muted={false}>{member.sectionLabel}</Label>
                        <h3
                          id={headingId}
                          data-testid={`team-dialog-name-${member.id}`}
                          className="text-display-l font-medium text-ink"
                        >
                          {member.name}
                        </h3>
                        <p className="text-body-l text-ink-muted">{member.role}</p>
                      </div>

                      {/* Bio Paragraphs */}
                      <div className="space-y-4">
                        {member.bio.map((paragraph, pIdx) => (
                          <p key={pIdx} className="text-body text-ink">
                            {paragraph}
                          </p>
                        ))}
                      </div>

                      {/* Focus Tags (mono, bullet-separated) */}
                      <div className="space-y-2 border-t border-line pt-5">
                        <span className="text-label-mono block text-ink-muted">
                          {TEAM_CARDS_CONTENT.focusHeadingLabel}
                        </span>
                        <p className="text-label-mono text-ink">
                          {member.focus.join(' \u2022 ')}
                        </p>
                      </div>

                      {/* Founder-only extras: 4 short chapters, founder's note, and Reach me block */}
                      {isFounder && (
                        <div className="space-y-8 border-t border-line pt-6">
                          {member.chapters && member.chapters.length > 0 && (
                            <div className="space-y-4">
                              <span className="text-label-mono block text-ink-muted">
                                {TEAM_CARDS_CONTENT.chaptersHeadingLabel}
                              </span>
                              <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {member.chapters.map((chapter) => (
                                  <li
                                    key={chapter.marker}
                                    className="space-y-1.5 rounded-[8px] border border-line bg-surface p-4"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="text-label-mono text-ink-muted">
                                        {chapter.marker}
                                      </span>
                                      <h4 className="font-sans text-base font-medium text-ink">
                                        {chapter.label}
                                      </h4>
                                    </div>
                                    <p className="text-body text-sm text-ink-muted">
                                      {chapter.text}
                                    </p>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}

                          {member.note && (
                            <blockquote className="space-y-2 rounded-[8px] border border-line bg-surface p-5">
                              <span className="text-label-mono block text-ink-muted">
                                {TEAM_CARDS_CONTENT.founderNoteLabel}
                              </span>
                              <p className="text-body-l font-normal text-ink">
                                {member.note.quote}
                              </p>
                              <footer className="text-label-mono pt-1 text-ink-muted">
                                {member.note.authorName} — {member.note.authorTitle}
                              </footer>
                            </blockquote>
                          )}

                          {/* Founder Reach Me Block */}
                          <div
                            data-testid="founder-reach-me-block"
                            className="space-y-4 rounded-[8px] border border-line bg-surface p-5"
                          >
                            <div className="space-y-1">
                              <h4 className="font-sans text-lg font-medium text-ink">
                                {reachMe.headline}
                              </h4>
                              <p className="text-label-mono text-ink-muted">
                                {reachMe.reassurance}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <a
                                href={reachMe.portfolioCta.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-testid="founder-portfolio-link"
                                onClick={() => {
                                  track('about_portfolio_clicked');
                                  track('team_dialog_link_clicked', {
                                    memberId: 'iseoluwa',
                                    network: 'portfolio',
                                  });
                                }}
                                className="text-btn inline-flex items-center gap-2 rounded-pill border border-line bg-bg px-4 py-2.5 text-ink transition-colors hover:border-ink"
                              >
                                <span>{reachMe.portfolioCta.label}</span>
                                <Icon name="arrow_outward" size={20} />
                              </a>

                              <button
                                type="button"
                                data-testid="founder-copy-email"
                                onClick={handleCopyFounderEmail}
                                className="text-btn inline-flex items-center gap-2 rounded-pill border border-line bg-bg px-4 py-2.5 text-ink transition-colors hover:border-ink"
                              >
                                <Icon name={copiedEmail ? 'check' : 'content_copy'} size={20} />
                                <span aria-live="polite">
                                  {copiedEmail
                                    ? reachMe.emailCta.copiedLabel
                                    : `${reachMe.emailCta.email}`}
                                </span>
                              </button>

                              <a
                                href={reachMe.whatsappCta.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  track('about_whatsapp_clicked');
                                  track('team_dialog_link_clicked', {
                                    memberId: 'iseoluwa',
                                    network: 'whatsapp',
                                  });
                                }}
                                className="text-btn inline-flex items-center gap-2 rounded-pill border border-line bg-bg px-4 py-2.5 text-ink transition-colors hover:border-ink"
                              >
                                <Icon name="whatsapp" size={20} />
                                <span>{reachMe.whatsappCta.label}</span>
                              </a>

                              <a
                                href={reachMe.bookingCta.href}
                                onClick={() => {
                                  track('about_booking_clicked');
                                  track('team_dialog_link_clicked', {
                                    memberId: 'iseoluwa',
                                    network: 'book_call',
                                  });
                                }}
                                className="text-btn inline-flex items-center gap-2 rounded-pill border border-line bg-bg px-4 py-2.5 text-ink transition-colors hover:border-ink"
                              >
                                <Icon name="call" size={20} />
                                <span>{reachMe.bookingCta.label}</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Primary Contact Action + Personal & Studio Secondary Links */}
                      <div className="space-y-5 border-t border-line pt-6">
                        <div className="flex flex-wrap items-center gap-3">
                          <Button
                            href={member.ctaHref}
                            variant="primary"
                            onClick={() => {
                              track('team_dialog_link_clicked', {
                                memberId: member.id,
                                network: 'work_with_member',
                              });
                              onClose();
                            }}
                          >
                            {member.ctaLabel}
                          </Button>

                          {personalLinks.map((item) => (
                            <a
                              key={item.network}
                              href={item.href}
                              target={item.href.startsWith('mailto:') ? undefined : '_blank'}
                              rel={
                                item.href.startsWith('mailto:')
                                  ? undefined
                                  : 'noopener noreferrer'
                              }
                              onClick={() =>
                                track('team_dialog_link_clicked', {
                                  memberId: member.id,
                                  network: item.network,
                                })
                              }
                              className="text-btn inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-4 py-2.5 text-ink transition-colors hover:border-ink"
                            >
                              <Icon name={item.icon} size={20} />
                              <span>{item.label}</span>
                            </a>
                          ))}
                        </div>

                        {/* Studio WhatsApp and Instagram secondary links from content/site.ts */}
                        <div className="flex flex-wrap items-center gap-6 pt-1">
                          <a
                            href={SITE_CONTENT.contact.whatsapp.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              track('team_dialog_link_clicked', {
                                memberId: member.id,
                                network: 'studio_whatsapp',
                              })
                            }
                            className="link-underline text-label-mono text-ink-muted hover:text-ink"
                          >
                            <Icon name="whatsapp" size={20} />
                            <span>{TEAM_CARDS_CONTENT.studioWhatsappLabel}</span>
                          </a>

                          <a
                            href={SITE_CONTENT.contact.instagram.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              track('team_dialog_link_clicked', {
                                memberId: member.id,
                                network: 'studio_instagram',
                              })
                            }
                            className="link-underline text-label-mono text-ink-muted hover:text-ink"
                          >
                            <Icon name="instagram" size={20} />
                            <span>{TEAM_CARDS_CONTENT.studioInstagramLabel}</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </dialog>
        );
      })}
    </>
  );
}
