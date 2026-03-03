import { auth } from "@/lib/auth";
import { db, demos, workspaces } from "@demokit/db";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

async function getDemoWithAuth(id: string, userId: string) {
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.ownerId, userId),
  });
  if (!workspace) return null;

  const demo = await db.query.demos.findFirst({
    where: and(eq(demos.id, id), eq(demos.workspaceId, workspace.id)),
  });
  return demo;
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const demo = await getDemoWithAuth(params.id, session.user.id);
  if (!demo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.title) updates.title = body.title;
  if (body.slug) updates.slug = body.slug;

  const [updated] = await db
    .update(demos)
    .set(updates)
    .where(eq(demos.id, params.id))
    .returning();

  return NextResponse.json({ demo: updated });
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const demo = await getDemoWithAuth(params.id, session.user.id);
  if (!demo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.delete(demos).where(eq(demos.id, params.id));
  return NextResponse.json({ success: true });
}
