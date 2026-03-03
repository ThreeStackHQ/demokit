import { db, demos } from "@demokit/db";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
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
  });
  if (!demo || demo.status !== "published") {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  await db
    .update(demos)
    .set({ viewCount: sql`${demos.viewCount} + 1` })
    .where(eq(demos.id, demo.id));

  return NextResponse.json({ success: true }, { headers: CORS_HEADERS });
}
