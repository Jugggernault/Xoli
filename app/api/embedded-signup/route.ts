import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth-server";

const META_GRAPH_VERSION = "v22.0";

/**
 * POST /api/embedded-signup
 *
 * Exchanges the short-lived code returned by Facebook Embedded Signup
 * for a business integration system user access token ("business token").
 *
 * The code has a 30-second TTL — this route runs on the Next.js edge/server
 * for minimal latency (faster than routing through Convex).
 *
 * Body: { code: string }
 * Returns: { access_token: string, token_type: string } or { error: string }
 */
export async function POST(req: NextRequest) {
  // ── Auth check ──────────────────────────────────────────────────────────
  const session = await isAuthenticated();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // ── Parse body ──────────────────────────────────────────────────────────
  let body: { code?: string };
  try {
    body = (await req.json()) as { code?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { code } = body;
  if (!code || typeof code !== "string") {
    return NextResponse.json(
      { error: "Missing or invalid 'code' parameter" },
      { status: 400 }
    );
  }

  // ── Validate env vars ──────────────────────────────────────────────────
  const appId = process.env.NEXT_PUBLIC_META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;

  if (!appId || !appSecret) {
    console.error("[embedded-signup] META_APP_ID or META_APP_SECRET not configured");
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  // ── Exchange code for business token ────────────────────────────────────
  const url = new URL(`https://graph.facebook.com/${META_GRAPH_VERSION}/oauth/access_token`);
  url.searchParams.set("client_id", appId);
  url.searchParams.set("client_secret", appSecret);
  url.searchParams.set("code", code);

  try {
    const res = await fetch(url.toString(), { method: "GET" });
    const data = (await res.json()) as
      | { access_token: string; token_type: string }
      | { error: { message: string; type: string; code: number } };

    if (!res.ok || "error" in data) {
      const errorMsg =
        "error" in data ? data.error.message : "Token exchange failed";
      console.error("[embedded-signup] Token exchange error:", errorMsg);
      return NextResponse.json(
        { error: errorMsg },
        { status: res.status >= 400 ? res.status : 400 }
      );
    }

    return NextResponse.json({
      access_token: data.access_token,
      token_type: data.token_type,
    });
  } catch (e) {
    console.error("[embedded-signup] Token exchange network error:", e);
    return NextResponse.json(
      { error: "Failed to contact Meta API" },
      { status: 502 }
    );
  }
}
