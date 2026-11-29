import { NextResponse } from 'next/server';
import { saveWaitlistEntry, sendWaitlistEmails } from '@/lib/email/waitlist-emails';
import { checkRateLimit } from '@/lib/rate-limit';
import { waitlistRequestSchema } from '@/lib/schemas/waitlist';

const MIN_SUBMIT_TIME_MS = 1500;

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip') ?? '127.0.0.1';
}

export async function POST(request: Request) {
  try {
    const ip = extractClientIp(request);
    const rateLimit = await checkRateLimit(`waitlist:${ip}`);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Too many requests from this network. Please wait a bit and try again.',
        },
        { status: 429 },
      );
    }

    const rawBody: unknown = await request.json();

    // Silent anti-spam honeypot check before schema validation
    if (
      typeof rawBody === 'object' &&
      rawBody !== null &&
      'honeypot' in rawBody &&
      typeof (rawBody as { honeypot?: unknown }).honeypot === 'string' &&
      ((rawBody as { honeypot: string }).honeypot ?? '').trim().length > 0
    ) {
      return NextResponse.json({ ok: true });
    }

    const parsed = waitlistRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Please enter a valid email address and try again.',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;

    // Minimum time-to-submit check
    if (Date.now() - data.startedAtMs < MIN_SUBMIT_TIME_MS) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Submission was too fast. Please review your details and try again.',
        },
        { status: 400 },
      );
    }

    await saveWaitlistEntry(data);
    await sendWaitlistEmails(data);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[/api/waitlist] Failed to process waitlist submission:', err);
    return NextResponse.json(
      {
        ok: false,
        error: 'We could not add you to the waitlist right now. Please try again in a moment.',
      },
      { status: 500 },
    );
  }
}
