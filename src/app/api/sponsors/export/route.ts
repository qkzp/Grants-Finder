// Spreadsheet download: ?format=xlsx|csv, plus template=1 for an empty one. Admins only.
import { sponsorDb } from "@/lib/sponsors/db";
import { UserError } from "@/lib/sponsors/errors";
import { exportSpreadsheet } from "@/lib/sponsors/exporter";
import { requireActor } from "@/lib/session";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  let actor;
  try {
    actor = await requireActor();
  } catch (e) {
    if (!(e instanceof UserError)) throw e;
    return new Response(e.message, { status: 401, headers: NO_STORE });
  }
  if (actor.role !== "admin") return new Response("Only an admin can do that.", { status: 403, headers: NO_STORE });

  const params = new URL(request.url).searchParams;
  const format = params.get("format");
  if (format !== "xlsx" && format !== "csv") return new Response("Choose format=xlsx or format=csv.", { status: 400, headers: NO_STORE });

  const file = await exportSpreadsheet(sponsorDb(), actor, format, params.get("template") === "1");
  return new Response(new Uint8Array(file.body), {
    headers: {
      ...NO_STORE,
      "Content-Type": file.contentType,
      "Content-Disposition": `attachment; filename="${file.filename}"`,
    },
  });
}
