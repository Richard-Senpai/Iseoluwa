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
│   │   └── contact/
│   │       ├── page.tsx              # Contact page (/contact) with ?package= & ?source= support
│   │       └── thank-you/page.tsx    # Post-submission confirmation (/contact/thank-you, noindex)
│   ├── api/
│   │   ├── newsletter/route.ts       # Newsletter subscription endpoint (Zod + honeypot)
│   │   └── contact/route.ts          # Contact form endpoint (Zod + honeypot + rate limit + Resend)
│   ├── sitemap.ts                    # Includes main routes, 3 work categories, and visible projects
│   └── robots.ts
├── components/
│   ├── ui/                           # Button, Icon, Container, Heading, Label, Tag, Accordion, ChipGroup, SectionDivider, PackagePrice
│   ├── layout/                       # Header, MenuOverlay, Footer, ConditionalFooter, SloganBand, Wordmark, ThemeToggle
│   ├── motion/                       # SmoothScroll, Reveal, SplitReveal, ScrollText, ProjectStack,
│   │                                 # SurfaceTransition, FooterReveal, PageTransition, TransitionLink,
│   │                                 # Cursor, Parallax, ThemeReveal, CategorySwiper, ZoomTransition, CardCarousel
│   └── media/                        # Media (next/image wrapper), LoopVideo, VideoPlayer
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
│   └── contact/
│       ├── components/               # ContactView, ContactInfoColumn, ProjectRequestForm,
│       │                             # BudgetPicker, ThankYouView
│       ├── contact.content.ts        # All Contact copy, BUDGET_RANGES (USD/NGN), options, mini FAQs
│       ├── countries.ts              # Lazy-loaded searchable country list
│       └── index.ts                  # Exports Contact components and content
├── content/
│   ├── site.ts                       # Studio name, tagline, slogan, contact details, socials, founder profile
│   ├── navigation.ts                 # Header & menu links, footer columns
│   ├── packages.ts                   # Single source of truth for all 7 packages (including Custom Package), USD/NGN pricing, and matcher rules
│   ├── projects.ts                   # Single source of truth for 3 categories and projects
│   └── team.ts                       # Single source of truth for team members and assignTeamCardThemes()
├── lib/
│   ├── animation/gsap.ts             # Single registration point for GSAP + plugins (ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin)
│   ├── email/contact-emails.ts       # Studio notification + client confirmation HTML emails (Resend + dev log fallback) & saveLead()
│   ├── schemas/contact.ts            # Shared client/server Zod schemas, getPackageDefaults(), evaluateBudgetFit()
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
  - 4:5 portrait inside an 8px themed frame (`rounded-[12px]`) with a solid bottom overlay panel (`rounded-[8px]`, no gradient, no transparency) displaying the bold member name, uppercase mono role, and `add` icon.
- **Carousel (`CardCarousel.tsx`)**:
  - Endless horizontal loop with left and right clone sets (`aria-hidden="true"` and `inert`) so wide viewports never show a gap and only original cards are focusable.
  - Supports mouse/touch drag with momentum and snapping (`Draggable` + `InertiaPlugin`), ArrowLeft/ArrowRight keys, Prev/Next buttons, horizontal trackpad wheel, and clicking a neighbour to centre it.
  - Active card is full scale (`1`) and crisp (`filter: none`); inactive cards are scaled to `0.9`, dimmed (`0.72`), and softly blurred (`3px` mobile, `2px` desktop; blur skipped on low-power devices).
  - Entrance lift (`ScrollTrigger` once) followed by continuous whole-pixel levitation (`snap: { y: 1 }`) with an opposite-phase breathing ground shadow element.
- **Profile Dialog (`TeamDialog.tsx`)**:
  - Renders one native `<dialog>` per member in the server-rendered HTML for SEO and accessibility, opened via `showModal()` with a solid 60% black scrim (`backdrop:bg-black/60`, zero backdrop blur).
  - Matches the opened card's scoped theme (`white`, `black`, or `dark-green`), zooms the portrait from the card into the left column via GSAP `Flip`, and reveals the right column with a short mask rise (`clearProps` on completion).
  - Includes previous/next member navigation inside the dialog, focus restoration to the opening card on close, and founder-specific chapters, note, and Reach me block (`View my portfolio` with `target="_blank"` and `rel="noopener noreferrer"`).
