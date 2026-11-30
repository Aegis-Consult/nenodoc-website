// Server-only Resend wrapper. Loaded lazily inside server handlers so the
// RESEND_API_KEY never reaches the client bundle.

import { Resend } from "resend";

const FROM_ADDRESS = "Nenodoc website <noreply@nenodoc.com>";
const TEAM_INBOX = "support@nenodoc.com";

let _resend: Resend | undefined;

function getResend(): Resend {
  if (_resend) return _resend;
  const key = process.env["RESEND_API_KEY"];
  if (!key) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  _resend = new Resend(key);
  return _resend;
}

export type DemoRequestPayload = {
  name: string;
  institution: string;
  email: string;
  need: string;
};

export type SendResult = { ok: true } | { ok: false; code: "send_error" };

/**
 * Notifies the support inbox of a new demo request. Reply-To is set to the
 * submitter's work email so hitting reply goes straight back to them.
 */
export async function sendDemoRequestEmail(payload: DemoRequestPayload): Promise<SendResult> {
  const subject = `Demo request · ${payload.name} · ${payload.institution}`;
  const text = [
    "Nenodoc website — new demo request",
    "",
    `Name:         ${payload.name}`,
    `Institution:  ${payload.institution}`,
    `Work email:   ${payload.email}`,
    "",
    "What they need",
    "──────────────",
    payload.need,
    "",
    "— sent from https://nenodoc.com/demo. Reply-To is the work address above.",
  ].join("\n");

  try {
    const resend = getResend();
    const { error } = await resend.emails.send({
      from: FROM_ADDRESS,
      to: TEAM_INBOX,
      subject,
      text,
      replyTo: payload.email,
    });
    if (error) {
      console.error("Resend send failed", error);
      return { ok: false, code: "send_error" };
    }
    return { ok: true };
  } catch (error) {
    console.error("Resend threw while sending", error);
    return { ok: false, code: "send_error" };
  }
}
