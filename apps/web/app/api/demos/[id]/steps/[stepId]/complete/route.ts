import { db, demos, demoAnalytics } from "@demokit/db";
import { eq, and } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: { id: string; stepId: string } }
) {
  const demo = await db.query.demos.findFirst({
    where: eq(demos.id, params.id),
  });
  if (!demo || demo.status !== "published") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const today = new Date().toISOString().split("T")[0];

  await db
    .insert(demoAnalytics)
    .values({
      demoId: params.id,
      date: today,
      completions: 1,
      views: 0,
      leads: 0,
    })
    .onConflictDoUpdate({
      target: [demoAnalytics.demoId, demoAnalytics.date],
      set: { completions: sql`${demoAnalytics.completions} + 1` },
    });

  return NextResponse.json({ success: true });
}
