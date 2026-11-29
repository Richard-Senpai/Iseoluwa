'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { Icon } from '@/components/ui/Icon';
import { TransitionLink } from '@/components/motion/TransitionLink';
import { NAVIGATION_CONTENT } from '@/content/navigation';
import { SITE_CONTENT } from '@/content/site';
import { useUIStore } from '@/store/ui.store';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { gsap, useGSAP } from '@/lib/animation/gsap';
import { MOTION } from '@/config/motion';
import { cn } from '@/lib/utils';

/**
 * Full-screen Menu Overlay (Design System Sections 7 & 14.1, Menu Fix Prompt Part 3):
 * - Own solid, opaque `.surface-inverse` surface (black with white text in light mode,
 *   white with black text in dark mode; zero transparency and zero backdrop blur).
 * - Giant editorial links (Home, Services, Work, About, FAQ, Contact) in full `--ink`
 *   (Display L), with the current page marked by an accent underline (`--line-accent`)
 *   and hover/focus states showing a clear accent underline and visible focus ring.
 * - Mono contact block (email, WhatsApp, Instagram), status line ("Available for new projects"),
 *   and studio taglines all pass >= 4.5:1 contrast in both themes.
 * - Focus trapping (including header controls and menu links), Escape to close, and scroll lock.
 */
export function MenuOverlay() {
  const pathname = usePathname();
  const isMenuOpen = useUIStore((s) => s.isMenuOpen);
  const setMenuOpen = useUIStore((s) => s.setMenuOpen);
  const { shouldSimplifyMotion } = useMotionPreference();

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Lock page scroll while menu is open
  useEffect(() => {
    if (!isMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  // Close menu on Escape and trap Tab focus inside while open
  useEffect(() => {
    if (!isMenuOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const overlayEl = overlayRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = overlayEl
      ? Array.from(overlayEl.querySelectorAll<HTMLElement>(focusableSelector))
      : [];

    const firstFocusable = focusables[0];
    firstFocusable?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }

      if (event.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isMenuOpen, setMenuOpen]);

  useGSAP(
    () => {
      const el = overlayRef.current;
      if (!el) return;

      gsap.killTweensOf(el);
      gsap.killTweensOf('.menu-link-item');

      if (shouldSimplifyMotion) {
        gsap.set(el, {
          autoAlpha: isMenuOpen ? 1 : 0,
          yPercent: 0,
        });
        gsap.set('.menu-link-item', { clearProps: 'transform,opacity' });
        return;
      }

      if (isMenuOpen) {
        // Set opaque surface & full opacity from the very first frame (no flash of unreadable text)
        gsap.set(el, { autoAlpha: 1 });
        gsap.fromTo(
          el,
          { yPercent: -2 },
          {
            yPercent: 0,
            duration: MOTION.duration.micro,
            ease: MOTION.ease.reveal,
            clearProps: 'transform',
          },
        );
        gsap.fromTo(
          '.menu-link-item',
          { yPercent: 28 },
          {
            yPercent: 0,
            duration: MOTION.duration.reveal * 0.65,
            stagger: MOTION.stagger.items,
            ease: MOTION.ease.reveal,
            clearProps: 'transform',
          },
        );
      } else {
        gsap.to(el, {
          autoAlpha: 0,
          yPercent: -4,
          duration: 0.3,
          ease: MOTION.ease.smoothOut,
        });
      }
    },
    { scope: overlayRef, dependencies: [isMenuOpen, shouldSimplifyMotion] },
  );

  return (
    <div
      id="global-menu-overlay"
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={NAVIGATION_CONTENT.header.menuOpenLabel}
      aria-hidden={!isMenuOpen}
      className={cn(
        'surface-inverse fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-bg pt-28 pb-12 text-ink',
        !isMenuOpen && 'pointer-events-none invisible opacity-0',
      )}
    >
      <Container className="flex flex-1 flex-col justify-between gap-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <nav
            aria-label={NAVIGATION_CONTENT.header.menuOpenLabel}
            className="lg:col-span-8"
          >
            <ul className="divide-y divide-line border-y border-line">
              {NAVIGATION_CONTENT.mainLinks.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href} className="overflow-hidden">
                    <div className="menu-link-item">
                      <TransitionLink
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline justify-between py-4 text-ink transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-line-accent md:py-5"
                      >
                        <span className="flex items-baseline gap-5 md:gap-8">
                          <span className="text-label-mono text-ink-muted transition-colors duration-200 group-hover:text-line-accent">
                            {item.number}
                          </span>
                          <span className="inline-flex flex-wrap items-center gap-3 md:gap-4">
                            <span
                              className={cn(
                                'text-display-l relative inline-block text-ink',
                                'after:absolute after:right-0 after:-bottom-1 after:left-0 after:h-[3px] after:bg-line-accent after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)]',
                                isActive
                                  ? 'after:origin-left after:scale-x-100'
                                  : 'after:origin-right after:scale-x-0 group-hover:after:origin-left group-hover:after:scale-x-100 group-focus-visible:after:origin-left group-focus-visible:after:scale-x-100',
                              )}
                            >
                              {item.label}
                            </span>
                            {item.badge && (
                              <span
                                data-testid={`menu-link-badge-${item.label.toLowerCase()}`}
                                className="text-label-mono rounded-pill border border-line bg-surface px-2.5 py-0.5 text-ink"
                              >
                                {item.badge}
                              </span>
                            )}
                          </span>
                        </span>
                        <Icon
                          name="arrow_outward"
                          size={24}
                          className="text-ink transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-line-accent"
                        />
                      </TransitionLink>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex flex-col justify-between gap-8 lg:col-span-4 lg:pl-8">
            <div className="space-y-6">
              <Label withStatusDot muted={false} className="text-ink">
                {SITE_CONTENT.statusText}
              </Label>

              <div className="space-y-3 pt-4">
                <p className="text-label-mono text-ink-muted">
                  {NAVIGATION_CONTENT.footer.columnHeadings.contact}
                </p>
                <a
                  href={`mailto:${SITE_CONTENT.contact.email}`}
                  className="link-underline block font-mono text-sm text-ink"
                >
                  {SITE_CONTENT.contact.email}
                </a>
                <a
                  href={SITE_CONTENT.contact.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline block font-mono text-sm text-ink"
                >
                  WhatsApp: {SITE_CONTENT.contact.whatsapp.display}
                </a>
                <a
                  href={SITE_CONTENT.contact.instagram.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline block font-mono text-sm text-ink"
                >
                  Instagram: {SITE_CONTENT.contact.instagram.handle}
                </a>
              </div>
            </div>

            <div className="space-y-3 border-t border-line pt-6">
              <p className="text-label-mono text-ink-muted">{SITE_CONTENT.taglineShort}</p>
              <p className="text-label-mono text-ink-muted">{SITE_CONTENT.regionsLine}</p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
