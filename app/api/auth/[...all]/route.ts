
import { handler } from "@/lib/auth-server";
import { NextRequest, NextResponse } from "next/server";

const { GET: _GET, POST: _POST } = handler;

function isConnRefused(e: unknown): boolean {
  if (!e || typeof e !== "object") return false;
  const err = e as Record<string, unknown>;
  return (
    err.code === "ECONNREFUSED" ||
    (err.cause as Record<string, unknown> | undefined)?.code === "ECONNREFUSED" ||
    (err.cause as Record<string, unknown> | undefined)?.errno === -111
  );
}

export async function GET(req: NextRequest, ctx: unknown) {
  try {
    return await _GET(req, ctx);
  } catch (e) {
    if (isConnRefused(e) && new URL(req.url).pathname.includes("get-session")) {
      return NextResponse.json({ session: null, user: null });
    }
    throw e;
  }
}

export async function POST(req: NextRequest, ctx: unknown) {
  try {
    return await _POST(req, ctx);
  } catch (e) {
    if (isConnRefused(e)) {
      return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
    }
    throw e;
  }
}

