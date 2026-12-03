"use server";
// Preview and commit for the spreadsheet import. Both need an admin; the backend checks that again.
import { revalidatePath } from "next/cache";
import type { ImportRow } from "@/lib/sponsors/import-parse";
import { commitImport, previewImport, type ImportPreview } from "@/lib/sponsors/importer";
import { sponsorDb } from "@/lib/sponsors/db";
import { UserError } from "@/lib/sponsors/errors";
import type { Status } from "@/lib/sponsors/labels";
import { requireActor } from "@/lib/session";

type Counts = { created: number; merged: number; skipped: number; outreach: number; awards: number; notesLeftOut?: number };

function fail(e: unknown): { error: string } {
  if (e instanceof UserError) return { error: e.message };
  console.error(e);
  return { error: "That didn't work. The file may be too large; split it and try again." };
}

export async function previewImportAction(
  rows: ImportRow[], statusMap: Record<string, Status>, lines?: number[],
): Promise<{ preview?: ImportPreview; error?: string }> {
  try {
    const actor = await requireActor();
    const preview = await previewImport(sponsorDb(), actor, rows, statusMap, lines);
    return { preview };
  } catch (e) {
    return fail(e);
  }
}

export async function commitImportAction(
  rows: ImportRow[], statusMap: Record<string, Status>, decisions: Record<string, string>, lines?: number[],
): Promise<{ counts?: Counts; error?: string }> {
  try {
    const actor = await requireActor();
    const counts = await commitImport(sponsorDb(), actor, rows, statusMap, decisions, lines);
    revalidatePath("/sponsors", "layout");
    return { counts };
  } catch (e) {
    return fail(e);
  }
}
