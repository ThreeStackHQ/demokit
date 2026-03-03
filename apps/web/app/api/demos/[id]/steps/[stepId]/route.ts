import { auth } from "@/lib/auth";
import { db, demos, demoSteps, workspaces } from "@demokit/db";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function verifyDemoOwnership(demoId: string, userId: string) {
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.ownerId, userId),
  });
  if (!workspace) return false;

  const demo = await db.query.demos.findFirst({
    where: and(eq(demos.id, demoId), eq(demos.workspaceId, workspace.id)),
  });
  return !!demo;
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string; stepId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const owned = await verifyDemoOwnership(params.id, session.user.id);
  if (!owned) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const { title, body: stepBody, hotspots } = body;

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (title !== undefined) updates.title = title;
  if (stepBody !== undefined) updates.body = stepBody;
  if (hotspots !== undefined) {
    updates.hotspots = Array.isArray(hotspots)
      ? hotspots.map((h: any) => ({
          ...h,
          label: h.label ? escapeHtml(String(h.label)) : "",
          description: h.description ? escapeHtml(String(h.description)) : "",
        }))
      : hotspots;
  }

  const [step] = await db
    .update(demoSteps)
    .set(updates)
    .where(
      and(
        eq(demoSteps.id, params.stepId),
        eq(demoSteps.demoId, params.id)
      )
    )
    .returning();

  if (!step) {
    return NextResponse.json({ error: "Step not found" }, { status: 404 });
  }
  return NextResponse.json({ step });
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string; stepId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const owned = await verifyDemoOwnership(params.id, session.user.id);
  if (!owned) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db
    .delete(demoSteps)
    .where(
      and(
        eq(demoSteps.id, params.stepId),
        eq(demoSteps.demoId, params.id)
      )
    );

  return NextResponse.json({ success: true });
}
