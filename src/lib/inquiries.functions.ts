import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendDemoRequestEmail } from "@/lib/email/resend.server";

// The /demo page's "Request information" form posts here. Inquiries are no
// longer stored in Supabase — a single email to the support inbox is the
// record of the request. The `website` field is a hidden honeypot; real
// submissions leave it empty.
const infoSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(160),
  institution: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254),
  need: z.string().trim().min(1).max(500),
  website: z.string().max(0),
});

export const submitInfoRequest = createServerFn({ method: "POST" })
  .inputValidator(infoSchema)
  .handler(async ({ data }) => {
    const result = await sendDemoRequestEmail({
      name: data.name,
      institution: data.institution,
      email: data.email,
      need: data.need,
    });
    if (!result.ok) {
      return { ok: false, errorCode: result.code };
    }
    return { ok: true, errorCode: "" };
  });
