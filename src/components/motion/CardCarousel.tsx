'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type WheelEvent,
} from 'react';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import {
  Draggable,
  gsap,
  ScrollTrigger,
  useGSAP,
} from '@/lib/animation/gsap';
import { MOTION } from '@/config/motion';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { useUIStore } from '@/store/ui.store';
import { cn } from '@/lib/utils';

export interface CardCarouselRenderItemParams<T> {
  item: T;
  index: number;
  isActive: boolean;
  isClone: boolean;
  priority: boolean;
  onCardClick: (event: MouseEvent<HTMLButtonElement>) => void;
  onMouseEnterCard: () => void;
  onMouseLeaveCard: () => void;
}

export interface CardCarouselProps<T> {
  items: readonly T[];
  getKey: (item: T) => string;
  renderCard: (params: CardCarouselRenderItemParams<T>) => ReactNode;
  getLiveAnnouncement: (item: T, index: number, total: number) => string;
  activeIndex: number;
  onActiveIndexChange: (nextIndex: number, direction: 'prev' | 'next') => void;
  onActiveCardOpen: (item: T, index: number) => void;
  ariaLabel: string;
  prevAriaLabel: string;
  nextAriaLabel: string;
  dragHint: string;
  cursorDragLabel?: string;
  cursorOpenLabel?: string;
  className?: string;
}

const SESSION_INTERACTED_KEY = 'iseoluwa_team_carousel_interacted';

/**
 * Reusable, typed `CardCarousel` (`src/components/motion/CardCarousel.tsx`, Prompt Section 3.3 & 3.4):
 * - Endless loop using 3 copies of the items (left clones, original center copies, right clones)
 *   so wide screens never show a gap. Clones are `aria-hidden="true"` and `inert`, and only originals are focusable.
 * - Momentum and snapping via GSAP `Draggable` and `InertiaPlugin`.
 * - Inputs: drag/swipe, ArrowLeft/ArrowRight keys, prev/next buttons, horizontal trackpad scroll,
 *   and clicking/tapping a neighbouring card to centre it. Tapping the active card opens its profile.
 * - Active card: scale 1, opacity 1, `filter: none`.
 * - Inactive cards: scale 0.9, dimmed (`opacity: 0.72`), and softly blurred (`blur(3px)` on mobile, `blur(2px)` on desktop),
 *   with blur skipped on low-power devices (`isLowPower` from `useMotionPreference`).
 * - Entrance lift on ScrollTrigger (`once`, ~25% visible) + gentle whole-pixel levitation (`snap: { y: 1 }`)
 *   and opposite-phase breathing ground shadow ellipse beneath each card.
 */
export function CardCarousel<T>({
  items,
  getKey,
  renderCard,
  getLiveAnnouncement,
  activeIndex,
  onActiveIndexChange,
  onActiveCardOpen,
  ariaLabel,
  prevAriaLabel,
  nextAriaLabel,
  dragHint,
  cursorDragLabel = 'Drag',
  cursorOpenLabel = 'Open',
  className,
}: CardCarouselProps<T>) {
  const total = items.length;
  const { reducedMotion, isLowPower, isTouch } = useMotionPreference();
  const setCursor = useUIStore((s) => s.setCursor);
  const resetCursor = useUIStore((s) => s.resetCursor);

  const [hasInteracted, setHasInteracted] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Virtual index in the 3*total track; middle copy starts at `total + activeIndex`
  const virtualIndexRef = useRef<number>(total + activeIndex);
  const activeIndexRef = useRef<number>(activeIndex);
  const stepWidthRef = useRef<number>(360);
  const baseOffsetRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const dragMovedRef = useRef<boolean>(false);
  const wheelCooldownRef = useRef<boolean>(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_INTERACTED_KEY) === '1') {
        setHasInteracted(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const markInteracted = useCallback(() => {
    setHasInteracted((prev) => {
      if (!prev) {
        try {
          window.sessionStorage.setItem(SESSION_INTERACTED_KEY, '1');
        } catch {
          // ignore
        }
      }
      return true;
    });
  }, []);

  // Build 3 copies: copy 0 (left clones), copy 1 (originals), copy 2 (right clones)
  const trackEntries = useMemo(() => {
    const entries: Array<{
      item: T;
      realIndex: number;
      virtualIndex: number;
      copyIndex: 0 | 1 | 2;
      isClone: boolean;
    }> = [];

    for (const copyIndex of [0, 1, 2] as const) {
      items.forEach((item, realIndex) => {
        entries.push({
          item,
          realIndex,
          virtualIndex: copyIndex * total + realIndex,
          copyIndex,
          isClone: copyIndex !== 1,
        });
      });
    }
    return entries;
  }, [items, total]);

  const computeXForVirtualIndex = useCallback((vIdx: number) => {
    return Math.round(baseOffsetRef.current - vIdx * stepWidthRef.current);
  }, []);

  // Rebase virtual index and track X into the middle copy [total .. 2*total - 1] seamlessly
  const normalizeToMiddleCopy = useCallback(() => {
    const trackEl = trackRef.current;
    if (!trackEl || total === 0) return;

    const currentV = virtualIndexRef.current;
    const normalizedMod = ((currentV % total) + total) % total;
    const targetV = total + normalizedMod;

    if (targetV !== currentV) {
      const currentX = Number(gsap.getProperty(trackEl, 'x')) || 0;
      const deltaSlots = targetV - currentV;
      const rebasedX = Math.round(currentX - deltaSlots * stepWidthRef.current);
      virtualIndexRef.current = targetV;
      gsap.set(trackEl, { x: rebasedX });
    }
  }, [total]);

  const measureAndPosition = useCallback(() => {
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!viewportEl || !trackEl || total === 0) return;

    const firstSlot = trackEl.querySelector<HTMLElement>('[data-carousel-slot]');
    if (!firstSlot) return;

    const style = window.getComputedStyle(trackEl);
    const gap = parseFloat(style.columnGap || style.gap || '24') || 24;
    const cardW = firstSlot.offsetWidth;
    const viewportW = viewportEl.clientWidth;

    stepWidthRef.current = cardW + gap;
    baseOffsetRef.current = (viewportW - cardW) / 2;

    const normalizedMod = ((activeIndexRef.current % total) + total) % total;
    virtualIndexRef.current = total + normalizedMod;

    gsap.set(trackEl, {
      x: computeXForVirtualIndex(virtualIndexRef.current),
    });
  }, [total, computeXForVirtualIndex]);

  // Animate to a specific virtual index and rebase to middle copy on completion
  const goToVirtualIndex = useCallback(
    (
      nextVirtualIdx: number,
      userTriggered: boolean,
      explicitDirection?: 'prev' | 'next',
    ) => {
      const trackEl = trackRef.current;
      if (!trackEl || total === 0) return;

      const prevReal = activeIndexRef.current;
      const nextReal = ((nextVirtualIdx % total) + total) % total;
      const direction: 'prev' | 'next' =
        explicitDirection ??
        (nextVirtualIdx < virtualIndexRef.current ? 'prev' : 'next');

      virtualIndexRef.current = nextVirtualIdx;
      activeIndexRef.current = nextReal;

      if (userTriggered) {
        markInteracted();
        if (nextReal !== prevReal || explicitDirection) {
          onActiveIndexChangeRef.current(nextReal, direction);
        }
      }

      const targetX = computeXForVirtualIndex(nextVirtualIdx);

      gsap.killTweensOf(trackEl);

      if (reducedMotion) {
        gsap.set(trackEl, { x: targetX });
        normalizeToMiddleCopy();
        return;
      }

      gsap.to(trackEl, {
        x: targetX,
        duration: MOTION.cardCarousel.snapDuration,
        ease: MOTION.ease.smoothOut,
        overwrite: 'auto',
        onComplete: () => {
          normalizeToMiddleCopy();
        },
      });
    },
    [
      total,
      reducedMotion,
      markInteracted,
      computeXForVirtualIndex,
      normalizeToMiddleCopy,
    ],
  );

  // Sync when parent changes activeIndex (e.g. from dialog prev/next navigation)
  useEffect(() => {
    if (activeIndex === activeIndexRef.current) return;
    const prevReal = activeIndexRef.current;
    activeIndexRef.current = activeIndex;

    let delta = activeIndex - prevReal;
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;

    const nextV = virtualIndexRef.current + delta;
    goToVirtualIndex(nextV, false);
  }, [activeIndex, total, goToVirtualIndex]);

  const stepBy = useCallback(
    (delta: -1 | 1) => {
      normalizeToMiddleCopy();
      const nextV = virtualIndexRef.current + delta;
      goToVirtualIndex(nextV, true, delta < 0 ? 'prev' : 'next');
    },
    [normalizeToMiddleCopy, goToVirtualIndex],
  );

  const onActiveIndexChangeRef = useRef(onActiveIndexChange);
  useEffect(() => {
    onActiveIndexChangeRef.current = onActiveIndexChange;
  }, [onActiveIndexChange]);

  // Setup measurement, Draggable + InertiaPlugin, entrance lift, and whole-pixel levitation
  useGSAP(
    () => {
      const rootEl = rootRef.current;
      const trackEl = trackRef.current;
      if (!rootEl || !trackEl || total === 0) return;

      const isReduced =
        reducedMotion ||
        (typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      measureAndPosition();

      const handleResize = () => {
        gsap.killTweensOf(trackEl);
        measureAndPosition();
      };
      window.addEventListener('resize', handleResize);

      // 1. Entrance Lift + Continuous Whole-Pixel Float (skipped under reducedMotion)
      const floatEls = Array.from(
        trackEl.querySelectorAll<HTMLElement>('[data-carousel-float]'),
      );
      const liftEls = Array.from(
        trackEl.querySelectorAll<HTMLElement>('[data-carousel-lift]'),
      );
      const shadowEls = Array.from(
        trackEl.querySelectorAll<HTMLElement>('[data-carousel-shadow]'),
      );

      const floatTweens: gsap.core.Tween[] = [];
      let floatDelayedCall: gsap.core.Tween | null = null;
      let entranceTrigger: ScrollTrigger | null = null;

      const startGentleFloat = () => {
        if (isReduced) return;
        floatEls.forEach((floatEl, idx) => {
          const phaseIdx = idx % total;
          const dur = MOTION.cardCarousel.floatCycleDuration + (phaseIdx % 2) * 0.4;
          const delayOffset = phaseIdx * 0.65;

          const cardTween = gsap.fromTo(
            floatEl,
            { y: 0 },
            {
              y: -MOTION.cardCarousel.floatAmplitudePx,
              duration: dur / 2,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
              delay: delayOffset,
              snap: { y: 1 },
            },
          );
          floatTweens.push(cardTween);

          const shadowEl = shadowEls[idx];
          if (shadowEl) {
            const shadowTween = gsap.fromTo(
              shadowEl,
              { scaleX: 1, opacity: 0.14 },
              {
                scaleX: 0.88,
                opacity: 0.08,
                duration: dur / 2,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                delay: delayOffset,
              },
            );
            floatTweens.push(shadowTween);
          }
        });
      };

      if (isReduced) {
        gsap.killTweensOf(liftEls);
        gsap.killTweensOf(floatEls);
        gsap.set(liftEls, { clearProps: 'transform,opacity,willChange' });
        gsap.set(floatEls, { clearProps: 'transform,willChange' });
      } else {
        // Order lift stagger from the active center card outward
        const centerV = virtualIndexRef.current;
        gsap.set(liftEls, {
          y: MOTION.cardCarousel.liftOffsetY,
          rotateX: MOTION.cardCarousel.liftRotateXDeg,
          scale: MOTION.cardCarousel.liftInitialScale,
          transformPerspective: 1000,
        });
        gsap.set(shadowEls, { scaleX: 0.65, opacity: 0.05 });

        entranceTrigger = ScrollTrigger.create({
          trigger: rootEl,
          start: 'top 75%',
          once: true,
          onEnter: () => {
            if (isReduced) return;
            liftEls.forEach((el, idx) => {
              const dist = Math.abs(idx - centerV);
              gsap.to(el, {
                y: 0,
                rotateX: 0,
                scale: 1,
                duration: MOTION.cardCarousel.liftDuration,
                delay: Math.min(dist, 3) * MOTION.cardCarousel.liftStagger,
                ease: MOTION.ease.reveal,
                onStart: () => {
                  el.style.willChange = 'transform';
                },
                onComplete: () => {
                  gsap.set(el, { clearProps: 'transform,willChange' });
                },
              });
            });

            shadowEls.forEach((sh, idx) => {
              const dist = Math.abs(idx - centerV);
              gsap.to(sh, {
                scaleX: 1,
                opacity: 0.14,
                duration: MOTION.cardCarousel.liftDuration,
                delay: Math.min(dist, 3) * MOTION.cardCarousel.liftStagger,
                ease: MOTION.ease.reveal,
              });
            });

            floatDelayedCall = gsap.delayedCall(
              MOTION.cardCarousel.liftDuration + 0.2,
              startGentleFloat,
            );
          },
        });
      }

      // 2. Draggable + InertiaPlugin endless horizontal track
      let pressX = 0;
      let lastDragX = 0;
      let dragVelocityX = 0;

      const wrapTrackX = (rawX: number): number => {
        const span = total * stepWidthRef.current;
        if (span <= 0) return rawX;
        const centerStart = computeXForVirtualIndex(total);
        const centerEnd = computeXForVirtualIndex(2 * total);

        let wrapped = rawX;
        if (wrapped > centerStart + stepWidthRef.current * 0.5) {
          wrapped -= span;
          virtualIndexRef.current += total;
        } else if (wrapped < centerEnd - stepWidthRef.current * 0.5) {
          wrapped += span;
          virtualIndexRef.current -= total;
        }
        return wrapped;
      };

      const draggableInstances = Draggable.create(trackEl, {
        type: 'x',
        allowContextMenu: true,
        dragClickables: true,
        clickableTest: () => false,
        minimumMovement: 4,
        onPress: function () {
          gsap.killTweensOf(trackEl);
          normalizeToMiddleCopy();
          pressX = this.x;
          lastDragX = this.x;
          dragVelocityX = 0;
          isDraggingRef.current = false;
          dragMovedRef.current = false;
        },
        onDragStart: function () {
          isDraggingRef.current = true;
          dragMovedRef.current = true;
          markInteracted();
        },
        onDrag: function () {
          dragVelocityX = this.x - lastDragX;
          lastDragX = this.x;
          if (Math.abs(this.x - pressX) > 4) {
            dragMovedRef.current = true;
          }

          const wrappedX = wrapTrackX(this.x);
          if (wrappedX !== this.x) {
            gsap.set(trackEl, { x: wrappedX });
            this.update();
          }

          const step = stepWidthRef.current || 1;
          const nearestV = Math.round((baseOffsetRef.current - wrappedX) / step);
          const nearestReal = ((nearestV % total) + total) % total;
          if (nearestReal !== activeIndexRef.current) {
            const dir: 'prev' | 'next' = dragVelocityX < 0 ? 'next' : 'prev';
            activeIndexRef.current = nearestReal;
            virtualIndexRef.current = nearestV;
            onActiveIndexChangeRef.current(nearestReal, dir);
          }
        },
        onDragEnd: function () {
          isDraggingRef.current = false;
          const step = stepWidthRef.current || 1;
          const currentX = this.x;
          const totalDelta = currentX - pressX;
          const rawV = (baseOffsetRef.current - currentX) / step;
          let targetV = Math.round(rawV);

          // Quick flick or drag past 18% of card width advances 1 or 2 cards smoothly
          if (!isReduced && Math.abs(dragVelocityX) > 12) {
            const extraCards = Math.abs(dragVelocityX) > 36 ? 2 : 1;
            targetV =
              dragVelocityX < 0
                ? Math.floor(rawV) + extraCards
                : Math.ceil(rawV) - extraCards;
          } else if (
            targetV === virtualIndexRef.current &&
            Math.abs(totalDelta) > step * 0.18
          ) {
            targetV = virtualIndexRef.current + (totalDelta < 0 ? 1 : -1);
          }

          const dir: 'prev' | 'next' =
            totalDelta < 0 || targetV > virtualIndexRef.current ? 'next' : 'prev';
          goToVirtualIndex(targetV, true, dir);

          window.setTimeout(() => {
            dragMovedRef.current = false;
          }, 60);
        },
      });

      return () => {
        window.removeEventListener('resize', handleResize);
        entranceTrigger?.kill();
        floatDelayedCall?.kill();
        floatTweens.forEach((t) => t.kill());
        draggableInstances.forEach((d) => d.kill());
      };
    },
    {
      scope: rootRef,
      dependencies: [
        total,
        reducedMotion,
        measureAndPosition,
        normalizeToMiddleCopy,
        computeXForVirtualIndex,
        goToVirtualIndex,
        markInteracted,
      ],
    },
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepBy(-1);
    }
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    // Only respond to intentional horizontal trackpad scroll; vertical scroll passes straight through
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 18) {
      return;
    }
    if (wheelCooldownRef.current) return;
    wheelCooldownRef.current = true;

    stepBy(event.deltaX > 0 ? 1 : -1);

    window.setTimeout(() => {
      wheelCooldownRef.current = false;
    }, 480);
  };

  const handleSlotCardClick = (
    event: MouseEvent<HTMLButtonElement>,
    entryVirtualIndex: number,
    entryRealIndex: number,
    item: T,
  ) => {
    if (dragMovedRef.current || isDraggingRef.current) {
      event.preventDefault();
      return;
    }

    if (entryRealIndex === activeIndexRef.current) {
      markInteracted();
      resetCursor();
      onActiveCardOpen(item, entryRealIndex);
    } else {
      const dir: 'prev' | 'next' =
        entryVirtualIndex < virtualIndexRef.current ? 'prev' : 'next';
      goToVirtualIndex(entryVirtualIndex, true, dir);
    }
  };

  const activeItem = items[activeIndex] ?? items[0];
  const counterLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      onWheel={handleWheel}
      className={cn('relative w-full', className)}
    >
      {/* Polite screen-reader live region announcing active member */}
      {activeItem && (
        <div
          data-testid="team-carousel-live-region"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {getLiveAnnouncement(activeItem, activeIndex, total)}
        </div>
      )}

      {/* Full-width edge-to-edge card stage (vertical scroll passes straight through via touch-action: pan-y) */}
      <div
        ref={viewportRef}
        data-testid="card-carousel-viewport"
        onMouseEnter={() => !isTouch && setCursor('drag', cursorDragLabel)}
        onMouseLeave={() => !isTouch && resetCursor()}
        className="relative w-full overflow-hidden py-8 [touch-action:pan-y] md:py-12"
      >
        <div
          ref={trackRef}
          data-testid="card-carousel-track"
          className="flex w-max items-center gap-4 md:gap-5 lg:gap-6"
        >
          {trackEntries.map((entry) => {
            const key = `${getKey(entry.item)}-copy-${entry.copyIndex}`;
            const rawDiff = Math.abs(entry.realIndex - activeIndex);
            const ringDist = total > 0 ? Math.min(rawDiff, total - rawDiff) : 0;
            const isSlotActive = ringDist === 0;
            const isImmediateNeighbor = ringDist === 1;
            const isPriority =
              entry.copyIndex === 1 &&
              (entry.realIndex === 0 ||
                entry.realIndex === 1 ||
                entry.realIndex === total - 1);

            return (
              <div
                key={key}
                data-carousel-slot={entry.virtualIndex}
                data-real-index={entry.realIndex}
                data-copy-index={entry.copyIndex}
                data-distance={ringDist}
                data-active={isSlotActive ? 'true' : 'false'}
                aria-hidden={entry.isClone ? 'true' : undefined}
                inert={entry.isClone ? true : undefined}
                className="team-card-slot relative w-[min(78vw,340px)] shrink-0 md:w-[clamp(280px,36vw,340px)] lg:w-[clamp(300px,28vw,400px)]"
              >
                {/* Entrance lift wrapper */}
                <div data-carousel-lift className="relative">
                  {/* Whole-pixel float wrapper */}
                  <div
                    data-carousel-float
                    data-testid={
                      !entry.isClone
                        ? `team-card-float-${getKey(entry.item)}`
                        : undefined
                    }
                    className="relative"
                  >
                    {/*
                      Scale / Opacity / Blur state wrapper (Prompt Part 2):
                      - Active card (ringDist === 0): scale 1, opacity 1, filter: none on all screens.
                      - Immediate neighbours (ringDist === 1):
                        * Mobile (<768px): scale 0.94, opacity 0.95 (~5% dim), blur(1.5px).
                        * Tablet (768–1023px): scale 0.94, opacity 0.96, blur(1px).
                        * Desktop (>=1024px): scale 0.94, opacity 1, filter: none (three central cards 100% clear).
                      - Cards further out (ringDist >= 2):
                        * scale 0.9, opacity 0.88, blur(1.5px) at most.
                      - Blur is skipped entirely on low-power devices or under reduced motion.
                    */}
                    <div
                      data-testid={
                        !entry.isClone
                          ? `team-card-visual-${getKey(entry.item)}`
                          : `team-card-clone-visual-${getKey(entry.item)}-${entry.copyIndex}`
                      }
                      data-active={isSlotActive ? 'true' : 'false'}
                      data-distance={ringDist}
                      className={cn(
                        'transition-[transform,opacity,filter] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isSlotActive
                          ? 'scale-100 opacity-100 [filter:none]'
                          : isImmediateNeighbor
                            ? isLowPower || reducedMotion
                              ? 'scale-[0.94] opacity-[0.95] [filter:none] md:opacity-[0.96] lg:opacity-100'
                              : 'scale-[0.94] opacity-[0.95] blur-[1.5px] md:opacity-[0.96] md:blur-[1px] lg:opacity-100 lg:[filter:none]'
                            : isLowPower || reducedMotion
                              ? 'scale-90 opacity-[0.88] [filter:none]'
                              : 'scale-90 opacity-[0.88] blur-[1.5px] md:blur-[1px] lg:blur-[1.5px]',
                      )}
                    >
                      {renderCard({
                        item: entry.item,
                        index: entry.realIndex,
                        isActive: isSlotActive,
                        isClone: entry.isClone,
                        priority: isPriority,
                        onCardClick: (e) =>
                          handleSlotCardClick(
                            e,
                            entry.virtualIndex,
                            entry.realIndex,
                            entry.item,
                          ),
                        onMouseEnterCard: () => {
                          if (isTouch) return;
                          if (isSlotActive) {
                            setCursor('open', cursorOpenLabel);
                          } else {
                            setCursor('drag', cursorDragLabel);
                          }
                        },
                        onMouseLeaveCard: () => {
                          if (isTouch) return;
                          setCursor('drag', cursorDragLabel);
                        },
                      })}
                    </div>
                  </div>

                  {/* Soft ground shadow ellipse beneath each card, tuned with --card-shadow so they read as one soft shadow */}
                  <div
                    aria-hidden="true"
                    data-carousel-shadow
                    className="pointer-events-none mx-auto mt-4 h-3 w-[70%] rounded-full bg-ink/15 blur-md dark:bg-black/45"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls Bar Under the Carousel: 01 / 04 counter, Prev & Next buttons, DRAG OR SWIPE hint */}
      <Container className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <div className="flex items-center gap-4">
            <span
              data-testid="team-carousel-counter"
              className="text-label-mono text-ink"
            >
              {counterLabel}
            </span>

            {/* Prev & Next buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="team-carousel-prev"
                aria-label={prevAriaLabel}
                onClick={() => stepBy(-1)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink"
              >
                <Icon name="arrow_back" size={20} />
              </button>

              <button
                type="button"
                data-testid="team-carousel-next"
                aria-label={nextAriaLabel}
                onClick={() => stepBy(1)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink"
              >
                <Icon name="arrow_forward" size={20} />
              </button>
            </div>
          </div>

          {/* DRAG OR SWIPE hint that fades out for the rest of the session after first interaction */}
          <p
            data-testid="team-carousel-hint"
            aria-hidden="true"
            className={cn(
              'text-label-mono transition-opacity duration-500',
              hasInteracted ? 'pointer-events-none opacity-0' : 'text-ink-muted opacity-100',
            )}
          >
            {dragHint}
          </p>
        </div>
      </Container>
    </div>
  );
}
