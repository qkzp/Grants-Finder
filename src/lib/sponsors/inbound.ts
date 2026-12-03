// The Resend "email.received" webhook. Everything in the request is treated as hostile.
import { Webhook } from "svix";
import { audit } from "./actor";
import type { Db } from "./db";
import { htmlToText, ingestEmail, memberByAddress } from "./emails";

export interface ReceivedEmail {
  from: string;
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  text?: string | null;
  html?: string | null;
  message_id?: string;
  created_at?: string;
  authentication?: { dmarc?: unknown } | null;
}

export type FetchEmail = (id: string) => Promise<ReceivedEmail>;

/** This reads one received email. The app never calls any sending endpoint. */
export const fetchFromResend: FetchEmail = async (id) => {
  const res = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend returned ${res.status}`);
  return (await res.json()) as ReceivedEmail;
};

const ADDRESS = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/;

/**
 * The one address a From value names: the whole value, or what is in the <brackets> at its end.
 * Anything else (an address inside a display name, a quoted local part, a trailing comment) is refused,
 * because DMARC only vouches for the real sending domain.
 */
export function senderAddress(from: string): string | null {
  const text = from.trim();
  const bracketed = text.match(/<([^<>]*)>$/);
  // A display name may not hold an address or angle brackets: "member@x.example <evil@y.example>" names evil@y.example.
  if (bracketed && /[@<>]/.test(text.slice(0, bracketed.index))) return null;
  const candidate = (bracketed ? bracketed[1] : text).trim().toLowerCase();
  // The whole candidate must be one address. A substring match would accept "a@x.example,b@y.example".
  return ADDRESS.test(candidate) ? candidate : null;
}

export async function handleInbound(
  db: Db, rawBody: string, headers: Headers, secret: string, fetchEmail: FetchEmail,
): Promise<{ status: number; result: string }> {
  let event: { type?: string; data?: { email_id?: string; from?: string } };
  try {
    // Throws on a wrong signature or an old timestamp (which blocks replays).
    new Webhook(secret).verify(rawBody, {
      "svix-id": headers.get("svix-id") ?? "",
      "svix-timestamp": headers.get("svix-timestamp") ?? "",
      "svix-signature": headers.get("svix-signature") ?? "",
    });
    event = JSON.parse(rawBody);
  } catch {
    return { status: 401, result: "bad signature" };
  }
  const emailId = event.data?.email_id;
  if (event.type !== "email.received" || !emailId) return { status: 200, result: "ignored" };

  const sender = senderAddress(event.data?.from ?? "");
  const member = sender ? await memberByAddress(db, sender) : undefined;
  if (!member) {
    await audit(db, null, "reject", "inbound", emailId, { reason: "sender is not an approved member" });
    return { status: 200, result: "rejected" };
  }

  const mail = await fetchEmail(emailId); // a failure here becomes a 500, so Resend retries
  // Fails closed: only an explicit DMARC pass counts. A missing or unknown result is a reject.
  if (JSON.stringify(mail.authentication?.dmarc ?? null) !== '"pass"') {
    await audit(db, null, "reject", "inbound", emailId, { reason: "sender is not DMARC-verified" });
    return { status: 200, result: "rejected" };
  }
  // DMARC speaks for the message's own From, so that has to be the member too. A missing From is refused.
  if (!mail.from || senderAddress(mail.from) !== sender) {
    await audit(db, null, "reject", "inbound", emailId, { reason: "sender does not match the message" });
    return { status: 200, result: "rejected" };
  }
  const sent = mail.created_at ? new Date(mail.created_at) : undefined;
  const saved = await ingestEmail(db, member.id, {
    messageId: mail.message_id,
    source: "forwarded",
    from: sender!,
    to: mail.to ?? [],
    cc: [...(mail.cc ?? []), ...(mail.bcc ?? [])],
    subject: mail.subject ?? "",
    text: mail.text || htmlToText(mail.html ?? "") || "(no text)",
    sentAt: sent && !Number.isNaN(sent.getTime()) ? sent : undefined,
  });
  return { status: 200, result: "duplicate" in saved ? "duplicate" : saved.organizationId ? "filed" : "unfiled" };
}
