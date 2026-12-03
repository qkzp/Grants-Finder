// Resend webhook. Public by necessity: authenticated by its signature, not by a session.
import { sponsorDb } from "@/lib/sponsors/db";
import { fetchFromResend, handleInbound } from "@/lib/sponsors/inbound";

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret || !process.env.RESEND_API_KEY) return new Response("Email intake is not set up", { status: 503 });
  const body = await request.text();
  if (body.length > 200_000) return new Response(null, { status: 413 });
  try {
    const { status, result } = await handleInbound(sponsorDb(), body, request.headers, secret, fetchFromResend);
    return Response.json({ result }, { status });
  } catch (e) {
    console.error("inbound failed", (e as { code?: string }).code ?? (e as Error).name);
    return new Response(null, { status: 500 });
  }
}
