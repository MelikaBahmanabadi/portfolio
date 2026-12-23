import { z } from "zod";

export const SERVICE_OPTIONS = [
  "Custom AI application",
  "AI agent or assistant",
  "LLM integration / RAG",
  "Machine learning",
  "Computer vision",
  "Data science & analytics",
  "Process automation",
  "Data engineering",
  "Web application",
  "Not sure yet",
] as const;

export const BUDGET_OPTIONS = ["Not sure yet", "Small project", "Medium project", "Large or ongoing"] as const;
export const TIMELINE_OPTIONS = ["Flexible", "Within 1 month", "1 to 3 months", "3 months or more"] as const;

/** Validation messages, in English; the form shows them translated. */
export const INQUIRY_MESSAGES = {
  name: "Please enter your name.",
  email: "Please enter a valid email address.",
  messageShort: "Tell me a little more about the idea (at least 20 characters).",
  messageLong: "Please keep the description under 4,000 characters.",
} as const;

/** Shared by the form and the server so both enforce the same rules. */
export const inquirySchema = z.object({
  name: z.string().trim().min(2, INQUIRY_MESSAGES.name).max(100),
  email: z.string().trim().email(INQUIRY_MESSAGES.email).max(255),
  company: z.string().trim().max(120).optional(),
  service: z.string().trim().max(60).optional(),
  budget: z.string().trim().max(40).optional(),
  timeline: z.string().trim().max(40).optional(),
  message: z
    .string()
    .trim()
    .min(20, INQUIRY_MESSAGES.messageShort)
    .max(4000, INQUIRY_MESSAGES.messageLong),
  source: z.string().trim().max(120).optional(),
  /** Honeypot: a person leaves this empty. */
  website: z.string().max(200).optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
