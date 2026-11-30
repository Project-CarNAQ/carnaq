import { z } from "zod";

/* Shared by the forms (client) and the API routes (server). The server never trusts the client's checks. */

export const interests = [
  { value: "commercial", label: "Commercial vehicle co-ownership" },
  { value: "buyback", label: "Ownership buyback arrangements" },
  { value: "learning", label: "Learning about CarNAQ" },
  { value: "partnership", label: "Partnerships" },
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const optional = (max: number) => z.string().trim().max(max).optional().default("");

export const emailField = z
  .string({ message: "Enter your email address." })
  .trim()
  .toLowerCase()
  .max(254, "That email address is too long.")
  .regex(EMAIL, "Enter a valid email address, like name@example.com.");

export const waitlistSchema = z.object({
  fullName: z.string({ message: "Enter your full name." }).trim().min(2, "Enter your full name.").max(80, "Use 80 characters or fewer."),
  email: emailField,
  phone: optional(20).refine((v) => v === "" || /^\+?[\d\s-]{7,19}$/.test(v), "Enter a phone number with digits only, like +92 300 1234567."),
  city: optional(60),
  interest: z.enum(["", ...interests.map((i) => i.value)] as [string, ...string[]], { message: "Choose one of the listed interests." }).optional().default(""),
  consent: z.literal(true, { message: "Tick the box so we may send you CarNAQ updates." }),
});
export type WaitlistInput = z.input<typeof waitlistSchema>;

export const contactSchema = z.object({
  name: z.string({ message: "Enter your name." }).trim().min(2, "Enter your name.").max(80, "Use 80 characters or fewer."),
  email: emailField,
  message: z.string({ message: "Write your message." }).trim().min(10, "Write a little more, at least 10 characters.").max(2000, "Keep it under 2,000 characters."),
});

/** Field name -> first error message, for showing errors under each field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
