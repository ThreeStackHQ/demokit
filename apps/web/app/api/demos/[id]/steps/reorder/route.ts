import { auth } from "@/lib/auth";
import { db, demos, demoSteps, workspaces } from "@demokit/db";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PUT(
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

  const body = await req.json().catch(() => ({}));
  const { stepIds } = body;
  if (!Array.isArray(stepIds)) {
    return NextResponse.json(
      { error: "stepIds array required" },
      { status: 400 }
    );
  }

  await Promise.all(
    stepIds.map((stepId: string, index: number) =>
      db
        .update(demoSteps)
        .set({ position: index, updatedAt: new Date() })
        .where(
          and(eq(demoSteps.id, stepId), eq(demoSteps.demoId, params.id))
        )
    )
  );

  return NextResponse.json({ success: true });
}
