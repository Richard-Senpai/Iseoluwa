'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Container } from '@/components/ui/Container';
import { Label } from '@/components/ui/Label';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { TransitionLink } from '@/components/motion/TransitionLink';
import { LEARN_CONTENT } from '@/features/learn/learn.content';
import {
  waitlistRequestSchema,
  type AcademyInterest,
} from '@/lib/schemas/waitlist';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/utils';

/**
 * Academy Section 3: Waitlist (`src/features/learn/sections/LearnWaitlist.tsx`, Prompt Part 3.2 & 3.3):
 * - Mono label `02 / WAITLIST`, Headline: "Be the first to know."
 * - Fields: email (required), name (optional), multi-select interest chips
 *   (Branding, Web design and development, Marketing, All of it), hidden honeypot,
 *   consent line linking to Privacy Policy, and "Join the waitlist" submit button.
 * - Preserves user input if sending fails, links validation errors via `aria-describedby`,
 *   and announces status in an accessible live region.
 */
export function LearnWaitlist() {
  const { waitlist } = LEARN_CONTENT;

  const startedAtRef = useRef<number>(Date.now() - 3000);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [interests, setInterests] = useState<AcademyInterest[]>([]);
  const [honeypot, setHoneypot] = useState('');

  const [emailError, setEmailError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState<string>('');

  const toggleInterest = (option: AcademyInterest) => {
    setInterests((prev) => {
      const exists = prev.includes(option);
      const next = exists ? prev.filter((item) => item !== option) : [...prev, option];
      if (!exists) {
        track('academy_interest_selected', { interest: option });
      }
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailError(null);
    setServerMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError(waitlist.emailRequiredError);
      return;
    }

    const payload = {
      email: trimmedEmail,
      name: name.trim(),
      interests,
      honeypot,
      startedAtMs: startedAtRef.current,
    };

    const parsed = waitlistRequestSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldError = parsed.error.flatten().fieldErrors.email?.[0];
      setEmailError(fieldError ?? waitlist.emailInvalidError);
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setStatus('error');
        setServerMessage(data.error || waitlist.errorMessage);
        return;
      }

      setStatus('success');
      setServerMessage(waitlist.successMessage);
      track('academy_waitlist_submitted', {
        interestsCount: interests.length,
        interests: interests.join(','),
      });
    } catch {
      setStatus('error');
      setServerMessage(waitlist.errorMessage);
    }
  };

  return (
    <section
      id="academy-waitlist"
      data-testid="academy-waitlist-section"
      className="border-t border-line py-[var(--section-pad-y)]"
    >
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Label, Headline, Intro */}
          <div className="space-y-6 lg:col-span-5">
            <Label>{waitlist.sectionLabel}</Label>
            <SplitReveal as="h2" className="text-display-l text-ink">
              {waitlist.headline}
            </SplitReveal>
            <p className="text-body-l max-w-[46ch] text-ink-muted">{waitlist.body}</p>
          </div>

          {/* Right column: Waitlist Form */}
          <div className="lg:col-span-7">
            <form
              data-testid="academy-waitlist-form"
              onSubmit={handleSubmit}
              noValidate
              className="space-y-8 rounded-card border border-line bg-surface p-6 md:p-10"
            >
              {/* Hidden honeypot field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="academy-waitlist-hp">{waitlist.honeypotLabel}</label>
                <input
                  id="academy-waitlist-hp"
                  data-testid="academy-waitlist-honeypot"
                  type="text"
                  name="honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Email field (required) */}
              <div className="space-y-2">
                <label
                  htmlFor="academy-waitlist-email"
                  className="text-label-mono block text-ink"
                >
                  {waitlist.emailLabel} *
                </label>
                <input
                  id="academy-waitlist-email"
                  data-testid="academy-waitlist-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder={waitlist.emailPlaceholder}
                  value={email}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'academy-waitlist-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  className="w-full border-0 border-b border-line bg-transparent py-3.5 text-lg text-ink placeholder:text-ink-muted focus:border-line-accent focus:outline-none"
                />
                {emailError && (
                  <p
                    id="academy-waitlist-email-error"
                    data-testid="academy-waitlist-email-error"
                    role="alert"
                    className="flex items-center gap-2 pt-1 font-sans text-sm text-ink"
                  >
                    <Icon name="error" size={18} className="text-line-accent" />
                    <span>{emailError}</span>
                  </p>
                )}
              </div>

              {/* Name field (optional) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="academy-waitlist-name"
                    className="text-label-mono block text-ink"
                  >
                    {waitlist.nameLabel}
                  </label>
                  <span className="text-label-mono text-ink-muted">
                    {waitlist.nameOptionalTag}
                  </span>
                </div>
                <input
                  id="academy-waitlist-name"
                  data-testid="academy-waitlist-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder={waitlist.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border-0 border-b border-line bg-transparent py-3.5 text-lg text-ink placeholder:text-ink-muted focus:border-line-accent focus:outline-none"
                />
              </div>

              {/* Multi-select interest chips */}
              <fieldset className="space-y-3">
                <legend className="text-label-mono text-ink">
                  {waitlist.interestsLabel}
                </legend>
                <div
                  role="group"
                  aria-label={waitlist.interestsLabel}
                  className="flex flex-wrap gap-2.5 pt-1"
                >
                  {waitlist.interestsOptions.map((option) => {
                    const isSelected = interests.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        data-testid={`academy-interest-chip-${option
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')}`}
                        aria-pressed={isSelected}
                        onClick={() => toggleInterest(option)}
                        className={cn(
                          'text-btn inline-flex items-center gap-2 rounded-pill border px-4 py-2.5 transition-colors duration-150',
                          isSelected
                            ? 'border-ink bg-ink text-bg'
                            : 'border-line bg-bg text-ink hover:border-line-accent',
                        )}
                      >
                        {isSelected && <Icon name="check" size={18} />}
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Consent line */}
              <p className="text-body text-sm text-ink-muted">
                {waitlist.consentPrefix}{' '}
                <TransitionLink
                  href={waitlist.consentPrivacyHref}
                  className="link-underline text-ink"
                >
                  {waitlist.consentPrivacyLabel}
                </TransitionLink>
                {waitlist.consentSuffix}
              </p>

              {/* Submit button & live status region */}
              <div className="space-y-4 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={status === 'submitting'}
                  data-testid="academy-waitlist-submit"
                >
                  {status === 'submitting' ? waitlist.submittingLabel : waitlist.submitLabel}
                </Button>

                <div aria-live="polite" aria-atomic="true">
                  {status === 'success' && (
                    <div
                      data-testid="academy-waitlist-success"
                      role="status"
                      className="mt-4 flex items-start gap-3 rounded-card border border-line bg-bg p-4 text-ink"
                    >
                      <Icon
                        name="check"
                        size={20}
                        className="mt-0.5 shrink-0 text-line-accent"
                      />
                      <div className="space-y-1">
                        <p className="font-sans text-base font-medium text-ink">
                          {waitlist.successHeading}
                        </p>
                        <p className="text-body text-sm text-ink-muted">{serverMessage}</p>
                      </div>
                    </div>
                  )}

                  {status === 'error' && serverMessage && (
                    <div
                      data-testid="academy-waitlist-error"
                      role="alert"
                      className="mt-4 flex items-start gap-3 rounded-card border border-line bg-bg p-4 text-ink"
                    >
                      <Icon
                        name="error"
                        size={20}
                        className="mt-0.5 shrink-0 text-line-accent"
                      />
                      <p className="text-body text-sm text-ink">{serverMessage}</p>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
