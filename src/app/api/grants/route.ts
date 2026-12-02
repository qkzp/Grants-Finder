/**
 * GET  /api/grants  - published grants matching a team profile (query params from query-params.ts).
 * POST /api/grants  - community "+ Submit a Grant"; saved as PENDING until approved via `npm run grants:approve`.
 */
import { NextResponse, type NextRequest } from "next/server";
import { parseGrantQuery } from "@/lib/grants/query-params";
import { createGrantSubmission, findMatchingGrants } from "@/lib/grants/repository";
import { validateGrantSubmission } from "@/lib/grants/submission";
import type {
  ApiErrorResponse,
  GrantSubmissionResponse,
  GrantsResponse,
} from "@/lib/grants/types";

const MAX_BODY_BYTES = 32 * 1024;

const NO_STORE = { "Cache-Control": "no-store" } as const;

function errorResponse(body: ApiErrorResponse, status: number) {
  return NextResponse.json<ApiErrorResponse>(body, { status, headers: NO_STORE });
}

/** Maps unexpected failures to 503 (no database configured) or 500 (everything else). Never leaks details. */
function serverError(error: unknown, context: string, message500: string) {
  if (error instanceof Error && error.message.startsWith("DATABASE_URL is not set")) {
    return errorResponse({ error: "The grant database is not configured yet." }, 503);
  }
  console.error(`[api/grants] ${context} failed:`, error);
  return errorResponse({ error: message500 }, 500);
}

export async function GET(request: NextRequest) {
  // Read request data before the try/catch so Next.js's prerender bail-out is never swallowed.
  const { query, invalid } = parseGrantQuery(request.nextUrl.searchParams);

  if (invalid.length > 0) {
    const fieldErrors: Record<string, string> = {};
    for (const key of invalid) fieldErrors[key] = "Unrecognized value.";
    return errorResponse({ error: "Invalid filter value.", fieldErrors }, 400);
  }

  try {
    const result = await findMatchingGrants(query);
    // Statuses depend on today's date, so this must never be cached.
    return NextResponse.json<GrantsResponse>(result, { status: 200, headers: NO_STORE });
  } catch (error) {
    return serverError(error, "GET", "Something went wrong loading grants. Please try again.");
  }
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return errorResponse({ error: "Content-Type must be application/json." }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return errorResponse({ error: "Request body is too large." }, 413);
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return errorResponse({ error: "Request body could not be read." }, 400);
  }
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
    return errorResponse({ error: "Request body is too large." }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return errorResponse({ error: "Request body must be valid JSON." }, 400);
  }

  const validation = validateGrantSubmission(body);
  if (!validation.success) {
    // Honeypot tripped: give bots nothing to work with.
    if ("website" in validation.fieldErrors) {
      return errorResponse({ error: "Submission rejected." }, 400);
    }
    return errorResponse(
      { error: "Please fix the highlighted fields.", fieldErrors: validation.fieldErrors },
      400,
    );
  }

  try {
    const { id } = await createGrantSubmission(validation.data);
    return NextResponse.json<GrantSubmissionResponse>(
      { id, publishStatus: "PENDING" },
      { status: 201, headers: NO_STORE },
    );
  } catch (error) {
    return serverError(
      error,
      "POST",
      "Something went wrong saving your grant. Your entries were not lost — please try again.",
    );
  }
}
