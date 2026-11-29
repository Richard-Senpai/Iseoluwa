# Iséoluwa Website — Architecture & Engineering Rules

This document summarizes the folder structure, technology layers, font and icon licensing setup, motion architecture, and coding rules from `iseoluwa-tech-stack.md` and `iseoluwa-design-system.md`.

---

## 1. Three-Layer Architecture

| Layer | Responsibility | Tools |
|---|---|---|
| **1. Page & Content** | Structure, copy, SEO, routing, forms | Next.js (App Router), TypeScript (strict), Tailwind CSS + CSS variable tokens |
| **2. Motion** | Smooth scroll, scroll-driven reveals, project stack, surface transitions, page transitions, custom cursor, category swiper, shared-element zoom, levitating team card carousel | GSAP (`ScrollTrigger`, `SplitText`, `Flip`, `Draggable`, `InertiaPlugin`), `@gsap/react` (`useGSAP`), Lenis |
| **3. Selective WebGL (Phase 3)** | Optional lazy-loaded hover distortion on a single shared canvas | React Three Fiber, drei, custom GLSL (deferred until Phase 3) |

---

## 2. Folder Structure

```text
src/
├── app/                              # Thin route files & metadata only
│   ├── layout.tsx                    # Fonts, theme, smooth scroll, page transitions, header, footer
│   ├── page.tsx                      # Home route: composes sections from features/home
│   ├── (marketing)/
│   │   ├── work/
│   │   │   ├── layout.tsx            # Persistent ZoomTransition overlay across /work routes
│   │   │   ├── page.tsx              # Stage 1: Full-screen CategorySwiper (/work)
│   │   │   └── [category]/
│   │   │       ├── page.tsx          # Stage 2: Category project scroll (/work/[category])
│   │   │       └── [slug]/
│   │   │           └── page.tsx      # Stage 3: Case study template (/work/[category]/[slug])
│   │   ├── services/page.tsx
│   │   ├── about/page.tsx
│   │   ├── faq/page.tsx
│   │   ├── learn/page.tsx                # Iséoluwa Academy coming-soon & waitlist page (/learn)
│   │   └── contact/
│   │       ├── page.tsx              # Contact page (/contact) with ?package= & ?source= support
│   │       └── thank-you/page.tsx    # Post-submission confirmation (/contact/thank-you, noindex)
│   ├── api/
│   │   ├── newsletter/route.ts       # Newsletter subscription endpoint (Zod + honeypot)
│   │   ├── waitlist/route.ts         # Academy waitlist endpoint (Zod + honeypot + min time + rate limit + Resend)
│   │   └── contact/route.ts          # Contact form endpoint (Zod + honeypot + rate limit + Resend)
│   ├── sitemap.ts                    # Includes main routes (including /learn), 3 work categories, and visible projects
│   └── robots.ts
├── components/
│   ├── ui/                           # Button, Icon, Container, Heading, Label, Tag, Accordion, ChipGroup, SectionDivider, PackagePrice
│   ├── layout/                       # Header, MenuOverlay, Footer, ConditionalFooter, SloganBand, Wordmark, ThemeToggle
│   ├── motion/                       # SmoothScroll, Reveal, SplitReveal, ScrollText, ProjectStack,
│   │                                 # SurfaceTransition, FooterReveal, PageTransition, TransitionLink,
│   │                                 # Cursor, Parallax, ThemeReveal, CategorySwiper, ZoomTransition, CardCarousel
│   └── media/                        # Media (next/image wrapper with natural ratio & typographic block modes), LoopVideo, VideoPlayer
├── features/
│   ├── home/
│   │   ├── sections/                 # Hero, Statement, SoundFamiliar, WhatWeDo, SelectedWork,
│   │   │                             # RecentBuildsStrip, WhyIseoluwa, HowItWorks, Packages, FaqTeaser,
│   │   │                             # Testimonials, ClosingCta
│   │   ├── home.content.ts           # All Home copy, problem list, process steps, FAQs, matcher logic
│   │   └── index.ts                  # Exports Home sections in display order
│   ├── work/
│   │   ├── components/               # CategoryPanel, CategoryView, CaseStudyView,
│   │   │                             # ProjectIndexOverlay, NextCategoryBanner, WorkClosingCta
│   │   ├── work.content.ts           # All Work copy, labels, and section headings
│   │   └── index.ts                  # Exports Work components and content
│   ├── about/
│   │   ├── components/               # TeamCard, TeamDialog
│   │   ├── sections/                 # AboutHero, TheName, TheTeam, VisionMissionGoal,
│   │   │                             # OurValues, WhyUs, WiderNetwork, WhereWeWork,
│   │   │                             # TheStandard, AboutClosingCta
│   │   ├── about.content.ts          # All About copy, founder chapters, values, pillars, and reach data
│   │   └── index.ts                  # Exports About sections and content
│   ├── learn/
│   │   ├── sections/                 # LearnHero, LearnPlanned, LearnWaitlist, LearnClosing
│   │   ├── learn.content.ts          # All Iséoluwa Academy copy, planned areas, and waitlist labels
│   │   └── index.ts                  # Exports Learn sections and content
│   └── contact/
│       ├── components/               # ContactView, ContactInfoColumn, ProjectRequestForm,
│       │                             # BudgetPicker, ThankYouView
│       ├── contact.content.ts        # All Contact copy, BUDGET_RANGES (USD/NGN), options, mini FAQs
│       ├── countries.ts              # Lazy-loaded searchable country list
│       └── index.ts                  # Exports Contact components and content
├── content/
│   ├── site.ts                       # Studio name, tagline, slogan, contact details, socials, founder profile
│   ├── navigation.ts                 # Header & menu links (including Academy with SOON badge), footer columns
│   ├── packages.ts                   # Single source of truth for all 7 packages (including Custom Package), USD/NGN pricing, and matcher rules
│   ├── brands.ts                     # Single source of truth for the 4 real brands (Tekora, Bernie, AshandBill, Puresprout) + brand-media.json wiring
│   ├── projects.ts                   # Single source of truth for 3 categories and projects
│   └── team.ts                       # Single source of truth for team members and assignTeamCardThemes()
├── lib/
│   ├── animation/gsap.ts             # Single registration point for GSAP + plugins (ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin)
│   ├── email/
│   │   ├── contact-emails.ts         # Studio notification + client confirmation HTML emails (Resend + dev log fallback) & saveLead()
│   │   └── waitlist-emails.ts        # Academy waitlist studio notification + subscriber confirmation emails & saveWaitlistEntry()
│   ├── schemas/
│   │   ├── contact.ts                # Shared client/server Zod schemas, getPackageDefaults(), evaluateBudgetFit()
│   │   └── waitlist.ts               # Shared client/server Zod schema for Academy waitlist
│   ├── analytics.ts                  # Typed track(eventName, props?) helper
│   ├── fonts.ts                      # IBM Plex Mono (next/font/google) + Aeonik (next/font/local)
│   ├── rate-limit.ts                 # 5 req/hour per IP rate limiter (Upstash Redis REST + in-memory fallback)
│   ├── seo.ts                        # Metadata, Organization, Person, ContactPage, & BreadcrumbList JSON-LD
│   └── utils.ts                      # Class merging helpers
├── hooks/                            # useMotionPreference, useMediaQuery, useScrollVelocity
├── store/
│   ├── ui.store.ts                   # Cursor, menu, velocity, currency, footer dark zone
│   └── zoom.ts                       # Shared-element ZoomTransition origin rects & active request
├── config/                           # motion.ts (eases, durations, swiper/zoom/cardCarousel tokens), breakpoints.ts
├── styles/
│   ├── tokens.css                    # Light & dark CSS variables, green accents, .surface-inverse, and .team-theme-* scopes
│   └── globals.css                   # Tailwind layers & fluid typography classes
├── assets/
│   ├── fonts/                        # Licensed Aeonik WOFF2 files (see instructions below)
│   └── icons/                        # Material Symbols (outlined, weight 300) SVGs
├── types/
│   ├── global.d.ts
│   ├── work.ts                       # WorkCategory, ProjectItem, ProjectMediaSlot interfaces
│   ├── team.ts                       # TeamMember, TeamCardTheme interfaces
│   └── contact.ts                    # ContactFormValues, BudgetRangeDefinition, BudgetFitAssessment types
└── tests/                            # Vitest unit tests & Playwright e2e tests
```

---

## 3. Motion Primitives (`src/components/motion/`)

All motion components use `useGSAP` with a scoped ref, import GSAP exclusively from `@/lib/animation/gsap`, read timing/ease tokens from `@/config/motion`, and respect `useMotionPreference()` for `prefers-reduced-motion`, touch, and low-power fallbacks:

- **`SmoothScroll`**: Single Lenis instance connected to `ScrollTrigger.update` and driven by `gsap.ticker`.
- **`Reveal`**: Fades and lifts content (`transform`, `opacity`) as it enters the viewport, clearing inline compositor styles in `onComplete`.
- **`SplitReveal`**: Line-by-line masked headline reveal using `SplitText`.
- **`ScrollText`**: Word-by-word scroll-scrubbed colour reveal (`--ink-muted` to `--ink`, never partial opacity or blur) for editorial statements and case study overviews.
- **`CardCarousel`**: Endless horizontal card carousel driven by GSAP `Draggable` and `InertiaPlugin`, with clone tracks (`aria-hidden` and `inert`), entrance lift (`ScrollTrigger` once), whole-pixel levitation (`snap: { y: 1 }`), opposite-phase ground shadow breathing, and active-card sharpening (`filter: none` on active, soft blur on inactive cards skipped on low-power devices).
- **`ProjectStack`**: Generalised scroll-driven project showcase where incoming cards slide over outgoing cards (which scale to `0.94`, darken, and parallax), with inner media clip-path reveal, `01 / 04` counter updates, optional edge scroll-progress bar, and zoom trigger into case studies.
- **`CategorySwiper`**: Full-screen (`100dvh`) draggable carousel (`Draggable` + velocity snapping) with rubber-band edge resistance, multi-layer depth parallax, drag-velocity tilt, and background surface interpolation (`Branding` light → `Websites` black → `Marketing` light).
- **`ZoomTransition`**: Persistent GSAP `Flip` shared-element transition mounted in `app/(marketing)/work/layout.tsx`, expanding a category or project preview frame to fill the viewport on enter and shrinking back to its stored origin on Back.
- **`SurfaceTransition`**: Rising-tide footer transition using a self-contained curved top-edge path helper (`buildRisingTideEdgePath`) inside the bottom padding zone (`clamp(128px, 24vh, 280px)`), keeping closing-section text in its constant `--ink` colour across all scroll positions.
- **`FooterReveal`**: Curtain-style reveal of the footer beneath the closing section on viewports tall enough to fit the footer, gracefully falling back to normal document flow on short screens.
- **`PageTransition` & `TransitionLink`**: 700ms black wipe panel with mono page title between internal routes, resetting scroll and moving focus to the new page `h1`.
- **`Cursor`**: Desktop-only `gsap.quickTo` follower dot that expands into a labeled ring (`View`, `Talk`, `Play`, `Drag`, `Enter`, `Hello`, `Open`) over interactive targets.
- **`Parallax`**: Inner-parallax media wrapper translating media inside overflow-clipped frames.
- **`ThemeReveal`**: Circular clip-path reveal originating from the theme toggle button via the View Transitions API.

---

## 4. Adding Licensed Aeonik Font Files

Per the design system, **Aeonik** (by CoType Foundry) is a commercial typeface. Until the WOFF2 files are added, `--font-sans` falls back to a neutral system sans-serif (`system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif`).

To enable Aeonik in production:
1. Place the licensed WOFF2 files in `src/assets/fonts/`:
   - `src/assets/fonts/Aeonik-Light.woff2` (weight `300`, optional)
   - `src/assets/fonts/Aeonik-Regular.woff2` (weight `400`)
   - `src/assets/fonts/Aeonik-Medium.woff2` (weight `500`)
2. In `src/lib/fonts.ts`, uncomment the `localFont` block for `aeonik` and pass `aeonik.variable` alongside `ibmPlexMono.variable` in `getFontVariables()`.

---

## 5. Coding Rules

1. **No copy inside components.** All text, links, prices, and lists live in `src/content/` or `src/features/<page>/<page>.content.ts`.
2. **One responsibility per file.** Pages in `src/app/` only compose feature sections and declare metadata.
3. **Server Components by default.** Add `"use client"` only to interactive or animated leaf components.
4. **Design tokens only.** Never hardcode hex values or font names inside components.
5. **Strict TypeScript.** No `any`.
6. **Retired Identifier Guard (`pnpm check:retired`).** Runs automatically before unit tests to ensure retired motion/media components are never reintroduced.

---

## 6. About Page Name & Team Carousel Architecture

### 6.1 Clean Name Section (`src/features/about/sections/TheName.tsx`)
- Renders in normal vertical scrolling (no pin, no canvas, no media):
  1. Label `01 / THE NAME` and pronunciation line (`Pronounced ee-sheh-oh-loo-wah`).
  2. Large `iséoluwa` wordmark that splits into `isé` (`means work.`) and `oluwa` (`means the Lord.`) on scroll and rejoins.
  3. Centred statement beneath, lighting up word by word via `<ScrollText />` (`--ink-muted` to `--ink`, colour change only, zero opacity fade).

### 6.2 Levitating Team Card Carousel & Profile Dialog (`TheTeam.tsx`, `TeamCard.tsx`, `TeamDialog.tsx`, `CardCarousel.tsx`)
- **Theme Assignment (`assignTeamCardThemes`)**:
  - Cycles through `white` (`#FFFFFF` bg / `#0A0A0A` ink), `black` (`#0A0A0A` bg / `#FFFFFF` ink), and `dark-green` (`#0B4D34` bg / `#FFFFFF` ink) via scoped token classes (`.team-theme-white`, `.team-theme-black`, `.team-theme-dark-green` in `src/styles/tokens.css`).
  - Guarantees no two neighbouring cards share a theme, including across the endless loop wrap-around (for 4 members: `white`, `black`, `dark-green`, `black`).
- **Cards (`TeamCard.tsx`)**:
  - Soft, modern profile card matching the reference: 6px frame (`--card-frame: 6px`), large rounded corners (`32px` outer / `26px` inner, or `28px` / `22px` on cards under `340px` wide via container query), hairline border (`--card-border`), and wide gentle shadow (`--card-shadow`).
  - 4:5 portrait filling the frame with subtle `1.03` scale on hover, fading over the bottom 50% through `--card-scrim` into the card's theme colour (at least 90% opaque behind all text so text contrast is always >= 4.5:1; zero backdrop blur or glass).
  - Text inset `18px` (`--card-inset: 18px`): bold name (`24px` mobile / `26px` desktop) with a `20px` outlined Material Symbol `verified` badge (`--green-deep` on white, `--green-signal` on black and dark-green), regular role line (`14–15px`, muted, max 2 lines), and a bottom row pairing the mono counter (`01`, `02`, etc., `11px`) with a `44px` decorative (`aria-hidden="true"`) `"View profile +"` soft pill (`#F1F1EE`/`#0A0A0A` on white, `#1B1B1B`/`#FFFFFF` on black, `#12603F`/`#FFFFFF` on dark-green).
- **Carousel (`CardCarousel.tsx`)**:
  - Endless horizontal loop with left and right clone sets (`aria-hidden="true"` and `inert`) so wide viewports never show a gap and only original cards are focusable.
  - Supports mouse/touch drag with momentum and snapping (`Draggable` + `InertiaPlugin`), ArrowLeft/ArrowRight keys, Prev/Next buttons, horizontal trackpad wheel, and clicking a neighbour to centre it.
  - **Desktop (`>= 1024px`)**: Card width `clamp(300px, 28vw, 400px)`, gap `24px`. Three central cards (the active card and one neighbour on each side at `scale(0.94)`) are 100% clear (`filter: none`, `opacity: 1`). Cards further out (`distance >= 2`) get at most `blur(1.5px)` and a light dim (`opacity: 0.88`).
  - **Tablet (`768px–1023px`)**: Active card centred (`filter: none`, `opacity: 1`); neighbours partly visible with `blur(1px)` at most and `opacity: 0.96`.
  - **Mobile (`< 768px`)**: One card centred (`min(78vw, 340px)`), neighbours partly visible at the edges with `blur(1.5px)` at most and ~5% dim (`opacity: 0.95`).
  - Smooth `0.4s` CSS transition on `filter`, `transform`, and `opacity`; blur is skipped completely on low-power devices (`useMotionPreference`).
  - Entrance lift (`ScrollTrigger` once) followed by continuous whole-pixel levitation (`snap: { y: 1 }`) with an opposite-phase breathing ground shadow tuned to blend with `--card-shadow`.
- **Profile Dialog (`TeamDialog.tsx`)**:
  - Renders one native `<dialog>` per member in the server-rendered HTML for SEO and accessibility, opened via `showModal()` with a solid 60% black scrim (`backdrop:bg-black/60`, zero backdrop blur).
  - Matches the opened card's scoped theme (`white`, `black`, or `dark-green`), shares the card portrait's `26px` inner corner radius (`rounded-[26px]`), zooms the portrait from the card into the left column via GSAP `Flip`, and reveals the right column with a short mask rise (`clearProps` on completion).
  - Includes previous/next member navigation inside the dialog, focus restoration to the opening card on close, and founder-specific chapters, note, and Reach me block (`View my portfolio` with `target="_blank"` and `rel="noopener noreferrer"`).

---

## 7. Menu Overlay & Header Readability (`MenuOverlay.tsx`, `Header.tsx`, `tokens.css`)

- **Cause of Previous Readability Issue**:
  1. `MenuOverlay.tsx` previously mixed the `.surface-inverse` scope with hard-coded dark-theme utility values (`text-[#f5f5f3]`, `text-[#8f8f8a]`, `divide-[#242424]`, `border-[#242424]`, `text-green-signal`), and animated link items from `opacity: 0`. In dark mode (`.dark .surface-inverse`, where `--bg` is `#ffffff`), `#f5f5f3` links and `#19e37a` active/hover text became near-invisible against the white background.
  2. `Header.tsx` previously applied a semi-transparent blurred bar (`bg-[#0a0a0a]/95 text-[#ffffff] backdrop-blur-md`) whenever `isMenuOpen` was true, rather than using `.surface-inverse`, and `.surface-inverse` did not re-declare `--inverse-bg` and `--inverse-ink` for nested primary buttons.
- **Resolution**:
  - `.surface-inverse` and `.dark .surface-inverse` in `src/styles/tokens.css` re-declare `--bg`, `--surface`, `--ink`, `--ink-muted`, `--line`, `--line-accent`, `--inverse-bg`, and `--inverse-ink`.
  - Both `MenuOverlay` and `Header` (while `isMenuOpen` is true) use the solid, opaque `.surface-inverse` scope (`bg-bg text-ink`, zero transparency, zero `backdrop-filter`).
  - All links, counters, contact details, status labels, and header controls (`Wordmark`, `Menu`/`Close` toggle, `ThemeToggle`, `Let's talk` button) use semantic tokens (`text-ink`, `text-ink-muted`, `border-line`, `bg-line-accent`) and pass >= 4.5:1 WCAG AA contrast in both light and dark modes from the first frame.

