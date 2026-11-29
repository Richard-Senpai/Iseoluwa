import { SITE_CONTENT } from '@/content/site';
import type { BuiltEmail } from '@/lib/email/contact-emails';
import type { WaitlistRequestValues } from '@/lib/schemas/waitlist';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Persistence stub for future database or mailing list integration (Prompt Part 3.3).
 */
export async function saveWaitlistEntry(data: WaitlistRequestValues): Promise<void> {
  // TODO: Connect database or mailing list (e.g. Resend Contacts / Supabase / Notion) in one place when ready.
  void data;
}

export function buildWaitlistStudioNotificationEmail(
  data: WaitlistRequestValues,
  submittedAtIso: string = new Date().toISOString(),
): BuiltEmail {
  const to = process.env.CONTACT_TO_EMAIL || SITE_CONTENT.contact.email;
  const from = process.env.CONTACT_FROM_EMAIL || 'Iseoluwa Studio <hello@iseoluwa.com>';
  const displayName = data.name && data.name.trim().length > 0 ? data.name.trim() : 'Not provided';
  const interestsLabel =
    data.interests && data.interests.length > 0 ? data.interests.join(', ') : 'Not specified';

  const subject = `New Iséoluwa Academy waitlist signup: ${data.email}`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0a0a0a; line-height: 1.6; max-width: 600px;">
      <p style="font-family: monospace; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #525252;">
        ISÉOLUWA ACADEMY · WAITLIST SIGNUP
      </p>
      <h1 style="font-size: 22px; margin: 8px 0 16px;">${escapeHtml(data.email)}</h1>
      <ul style="padding-left: 18px;">
        <li><strong>Email:</strong> ${escapeHtml(data.email)}</li>
        <li><strong>Name:</strong> ${escapeHtml(displayName)}</li>
        <li><strong>Interests:</strong> ${escapeHtml(interestsLabel)}</li>
        <li><strong>Date:</strong> ${escapeHtml(submittedAtIso)}</li>
      </ul>
    </div>
  `.trim();

  return {
    to,
    from,
    replyTo: data.email,
    subject,
    html,
  };
}

export function buildWaitlistSubscriberConfirmationEmail(
  data: WaitlistRequestValues,
): BuiltEmail {
  const from = process.env.CONTACT_FROM_EMAIL || 'Iseoluwa Studio <hello@iseoluwa.com>';
  const replyTo = process.env.CONTACT_TO_EMAIL || SITE_CONTENT.contact.email;
  const greeting =
    data.name && data.name.trim().length > 0 ? `Hello ${escapeHtml(data.name.trim())},` : 'Hello,';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0a0a0a; line-height: 1.6; max-width: 600px;">
      <p style="font-family: monospace; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #525252;">
        ISÉOLUWA ACADEMY
      </p>
      <p style="margin-top: 16px;">${greeting}</p>
      <p>You are on the list for the Iséoluwa Academy. We will write to you when we open.</p>
      <p style="margin-top: 24px; color: #525252; font-size: 14px;">— The team at Iséoluwa</p>
    </div>
  `.trim();

  return {
    to: data.email,
    from,
    replyTo,
    subject: 'You are on the list for the Iséoluwa Academy',
    html,
  };
}

async function sendViaResend(email: BuiltEmail, apiKey: string): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: email.from,
      to: [email.to],
      reply_to: email.replyTo,
      subject: email.subject,
      html: email.html,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Resend API error (${response.status}): ${errorText}`);
  }
}

export async function sendWaitlistEmails(data: WaitlistRequestValues): Promise<void> {
  const studioEmail = buildWaitlistStudioNotificationEmail(data);
  const subscriberEmail = buildWaitlistSubscriberConfirmationEmail(data);
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV !== 'test') {
      console.info('[waitlist-emails] RESEND_API_KEY not set; logging emails in dev mode:', {
        studioSubject: studioEmail.subject,
        subscriberTo: subscriberEmail.to,
      });
    }
    return;
  }

  await Promise.all([
    sendViaResend(studioEmail, apiKey),
    sendViaResend(subscriberEmail, apiKey),
  ]);
}
