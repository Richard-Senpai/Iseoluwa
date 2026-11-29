import type { Metadata } from 'next';
import {
  LEARN_CONTENT,
  LearnClosing,
  LearnHero,
  LearnPlanned,
  LearnWaitlist,
} from '@/features/learn';
import { buildBreadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: LEARN_CONTENT.seo.title,
  description: LEARN_CONTENT.seo.description,
  path: '/learn',
});

/**
 * Iséoluwa Academy Route (`/learn`, Prompt Part 3):
 * Thin route file composing LearnHero, LearnPlanned, LearnWaitlist, and LearnClosing.
 */
export default function LearnPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Iséoluwa Academy', path: '/learn' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <LearnHero />
      <LearnPlanned />
      <LearnWaitlist />
      <LearnClosing />
    </>
  );
}
