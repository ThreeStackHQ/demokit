import { db, demos, demoLeads } from "@demokit/db";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getPlanLimits, UPGRADE_URL } from "@/lib/tier";
import { rateLimit } from "@/lib/rate-limit";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(
  req: Request,
  { params }: { params: { slug: string } }
) {
  const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
  const rl = await rateLimit(ip);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429, headers: CORS_HEADERS }
    );
  }

  const demo = await db.query.demos.findFirst({
    where: eq(demos.slug, params.slug),
    with: { workspace: true },
  });

  if (!demo || demo.status !== "published") {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  const workspace = (demo as any).workspace;
  const limits = getPlanLimits(workspace?.plan ?? "free");
  if (!limits.leadCapture) {
    return NextResponse.json(
      {
        error: "Lead capture requires Indie or Pro plan",
        upgradeUrl: UPGRADE_URL,
      },
      { status: 403, headers: CORS_HEADERS }
    );
  }

  const body = await req.json().catch(() => ({}));
  const { email } = body;
  if (!email || typeof email !== "string") {
    return NextResponse.json(
      { error: "Email required" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const [lead] = await db
    .insert(demoLeads)
    .values({
      demoId: demo.id,
      email,
      capturedAt: new Date(),
    })
    .returning();

  // Increment leadCount
  await db
    .update(demos)
    .set({ leadCount: sql`${demos.leadCount} + 1` })
    .where(eq(demos.id, demo.id));

  return NextResponse.json({ success: true, lead }, { headers: CORS_HEADERS });
}
