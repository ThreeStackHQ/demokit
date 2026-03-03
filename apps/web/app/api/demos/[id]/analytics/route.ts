import { auth } from "@/lib/auth";
import { db, demos, demoAnalytics, workspaces } from "@demokit/db";
import { eq, and, gte } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.ownerId, session.user.id),
  });
  if (!workspace) {
    return NextResponse.json({ error: "No workspace" }, { status: 404 });
  }

  const demo = await db.query.demos.findFirst({
    where: and(eq(demos.id, params.id), eq(demos.workspaceId, workspace.id)),
  });
  if (!demo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const dateStr = thirtyDaysAgo.toISOString().split("T")[0];

  const analytics = await db.query.demoAnalytics.findMany({
    where: and(
      eq(demoAnalytics.demoId, params.id),
      gte(demoAnalytics.date, dateStr)
    ),
    orderBy: (a: any, { asc }: any) => [asc(a.date)],
  });

  const totalViews = analytics.reduce((sum, a) => sum + (a.views ?? 0), 0);
  const totalCompletions = analytics.reduce(
    (sum, a) => sum + (a.completions ?? 0),
    0
  );
  const conversionRate =
    totalViews > 0 ? (totalCompletions / totalViews) * 100 : 0;

  return NextResponse.json({
    data: analytics,
    totalViews,
    totalCompletions,
    conversionRate: Math.round(conversionRate * 100) / 100,
  });
}
