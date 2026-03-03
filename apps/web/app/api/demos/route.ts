import { auth } from "@/lib/auth";
import { db, demos, workspaces } from "@demokit/db";
import { eq, count } from "drizzle-orm";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";
import { getPlanLimits, UPGRADE_URL } from "@/lib/tier";

async function getWorkspace(userId: string) {
  return db.query.workspaces.findFirst({
    where: eq(workspaces.ownerId, userId),
  });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return NextResponse.json({ error: "No workspace" }, { status: 404 });
  }

  const allDemos = await db.query.demos.findMany({
    where: eq(demos.workspaceId, workspace.id),
    with: {
      steps: {
        orderBy: (s: any, { asc }: any) => [asc(s.position)],
        limit: 1,
      },
    },
    orderBy: (d: any, { desc }: any) => [desc(d.createdAt)],
  });

  const result = allDemos.map((d: any) => {
    const steps = d.steps as Array<{ screenshotKey: string | null }>;
    return {
      ...d,
      stepCount: steps?.length ?? 0,
      thumbnail:
        steps?.[0]?.screenshotKey
          ? `${process.env.R2_PUBLIC_URL}/${steps[0].screenshotKey}`
          : null,
      steps: undefined,
    };
  });

  return NextResponse.json({ demos: result });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) {
    return NextResponse.json({ error: "No workspace" }, { status: 404 });
  }

  const limits = getPlanLimits(workspace.plan);

  if (limits.maxDemos !== Infinity) {
    const [result] = await db
      .select({ count: count() })
      .from(demos)
      .where(eq(demos.workspaceId, workspace.id));

    if (Number(result.count) >= limits.maxDemos) {
      return NextResponse.json(
        { error: "Demo limit reached for your plan", upgradeUrl: UPGRADE_URL },
        { status: 403 }
      );
    }
  }

  const body = await req.json().catch(() => ({}));
  const { title } = body;
  if (!title) {
    return NextResponse.json({ error: "Title required" }, { status: 400 });
  }

  const slug = nanoid(8);
  const [demo] = await db
    .insert(demos)
    .values({
      workspaceId: workspace.id,
      title,
      slug,
      status: "draft",
    })
    .returning();

  return NextResponse.json({ demo }, { status: 201 });
}
