import { auth } from "@/lib/auth";
import { db, demos, workspaces } from "@demokit/db";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(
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
    where: and(
      eq(demos.id, params.id),
      eq(demos.workspaceId, workspace.id)
    ),
  });
  if (!demo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [updated] = await db
    .update(demos)
    .set({ status: "published", updatedAt: new Date() })
    .where(eq(demos.id, params.id))
    .returning();

  return NextResponse.json({ demo: updated });
}
