import { sponsorDb } from "@/lib/sponsors/db";
import { getUser } from "@/lib/session";

export async function GET() {
  const user = await getUser();
  if (user?.status !== "approved") return new Response(null, { status: 401 });
  const [row] = await (sponsorDb()).query<{ version: string }>("select version::text from app_version");
  return Response.json(row, { headers: { "Cache-Control": "no-store" } });
}
