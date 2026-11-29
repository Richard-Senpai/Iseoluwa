import {
  ACADEMY_INTEREST_OPTIONS,
  type AcademyInterest,
} from '@/lib/schemas/waitlist';

export interface LearnPlannedTopic {
  number: string;
  title: string;
  description: string;
  tag: string;
}

export interface LearnPageContent {
  seo: {
    title: string;
    description: string;
  };
  hero: {
    sectionLabel: string;
    headline: string;
    body: string;
    statusLabel: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
  };
  planned: {
    sectionLabel: string;
    headline: string;
    topics: readonly LearnPlannedTopic[];
    note: string;
  };
  waitlist: {
    sectionLabel: string;
    headline: string;
    body: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailRequiredError: string;
    emailInvalidError: string;
    nameLabel: string;
    nameOptionalTag: string;
    namePlaceholder: string;
    interestsLabel: string;
    interestsOptions: readonly AcademyInterest[];
    honeypotLabel: string;
    consentPrefix: string;
    consentPrivacyLabel: string;
    consentPrivacyHref: string;
    consentSuffix: string;
    submitLabel: string;
    submittingLabel: string;
    successHeading: string;
    successMessage: string;
    errorMessage: string;
  };
  closing: {
    sectionLabel: string;
    headline: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
}

/**
 * Single source of truth for the Iséoluwa Academy page (`src/features/learn/learn.content.ts`, Prompt Part 3).
 * No invented course names, prices, dates, instructor credentials, or student numbers.
 */
export const LEARN_CONTENT: LearnPageContent = {
  seo: {
    title: 'Iséoluwa Academy | Coming Soon',
    description:
      'Practical lessons on branding, websites, and marketing from the team at Iséoluwa. Join the waitlist to be first to know when we open.',
  },
  hero: {
    sectionLabel: 'ISÉOLUWA ACADEMY',
    headline: 'Learn the craft behind great brands, websites, and marketing.',
    body: 'We are building a place to share what we know: practical, plain-language lessons from the team at Iséoluwa. It is coming soon.',
    statusLabel: 'IN THE PIPELINE',
    primaryCtaLabel: 'Join the waitlist',
    primaryCtaHref: '#academy-waitlist',
  },
  planned: {
    sectionLabel: '01 / PLANNED',
    headline: 'Three areas, one standard.',
    topics: [
      {
        number: '01',
        title: 'Branding.',
        description: 'How to build an identity people remember and trust.',
        tag: 'PLANNED',
      },
      {
        number: '02',
        title: 'Web.',
        description: 'How good websites are designed and built.',
        tag: 'PLANNED',
      },
      {
        number: '03',
        title: 'Marketing.',
        description: 'How to get your brand in front of the right people.',
        tag: 'PLANNED',
      },
    ],
    note: 'Topics may change as we build.',
  },
  waitlist: {
    sectionLabel: '02 / WAITLIST',
    headline: 'Be the first to know.',
    body: 'Leave your email and tell us what you want to learn. We will write to you when the Academy opens.',
    emailLabel: 'EMAIL ADDRESS',
    emailPlaceholder: 'you@example.com',
    emailRequiredError: 'Please enter your email address.',
    emailInvalidError: 'Please enter a valid email address.',
    nameLabel: 'YOUR NAME',
    nameOptionalTag: 'OPTIONAL',
    namePlaceholder: 'Your name',
    interestsLabel: 'WHAT DO YOU WANT TO LEARN?',
    interestsOptions: ACADEMY_INTEREST_OPTIONS,
    honeypotLabel: 'Leave this field empty',
    consentPrefix: 'We will only email you about the Iséoluwa Academy. Read our',
    consentPrivacyLabel: 'Privacy Policy',
    consentPrivacyHref: '/privacy',
    consentSuffix: '.',
    submitLabel: 'Join the waitlist',
    submittingLabel: 'Joining...',
    successHeading: 'You are on the list.',
    successMessage:
      'You are on the list for the Iséoluwa Academy. We will write to you when we open.',
    errorMessage:
      'We could not add you to the waitlist right now. Please check your details and try again.',
  },
  closing: {
    sectionLabel: '03 / WHILE WE BUILD',
    headline: 'In the meantime, see how we work.',
    primaryCta: {
      label: 'See our work',
      href: '/work',
    },
    secondaryCta: {
      label: 'Start a project',
      href: '/contact',
    },
  },
};
