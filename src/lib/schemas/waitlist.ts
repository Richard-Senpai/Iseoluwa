import { z } from 'zod';

export const ACADEMY_INTEREST_OPTIONS = [
  'Branding',
  'Web design and development',
  'Marketing',
  'All of it',
] as const;

export type AcademyInterest = (typeof ACADEMY_INTEREST_OPTIONS)[number];

export const waitlistRequestSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  name: z
    .string()
    .trim()
    .max(120, 'Name must be 120 characters or fewer.')
    .optional()
    .default(''),
  interests: z
    .array(z.enum(ACADEMY_INTEREST_OPTIONS))
    .max(4)
    .optional()
    .default([]),
  honeypot: z.string().optional().default(''),
  startedAtMs: z.number().int().positive(),
});

export type WaitlistRequestValues = z.infer<typeof waitlistRequestSchema>;
