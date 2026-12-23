import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";

import { inquirySchema } from "./inquiry";

/**
 * Stores a project inquiry and emails the project's owner about it.
 * The visitor's answer depends only on whether the inquiry was stored.
 */
export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((input) => inquirySchema.parse(input))
  .handler(async ({ data }) => {
    const { website, ...fields } = data;
    const isBot = Boolean(website);
    const id = crypto.randomUUID();

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("project_inquiries").insert({
      id,
      name: fields.name,
      email: fields.email,
      company: fields.company || null,
      service: fields.service || null,
      budget: fields.budget || null,
      timeline: fields.timeline || null,
      message: fields.message,
      source: fields.source || null,
      flagged_as_bot: isBot,
    });
    if (error) {
      console.error("project inquiry insert failed", error.message);
      return { ok: false as const };
    }
    if (isBot) return { ok: true as const };

    const lines = [
      `Name: ${fields.name}`,
      `Email: ${fields.email}`,
      fields.company ? `Company: ${fields.company}` : null,
      fields.service ? `Interested in: ${fields.service}` : null,
      fields.budget ? `Budget: ${fields.budget}` : null,
      fields.timeline ? `Timeline: ${fields.timeline}` : null,
      fields.source ? `Sent from: ${fields.source}` : null,
      "",
      fields.message,
    ].filter((line): line is string => line !== null);

    const result = await notifyOwner(
      { subject: "New project inquiry from your portfolio", text: lines.join("\n"), replyTo: fields.email },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `inquiry-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true as const };
  });
