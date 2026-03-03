import { auth } from "@/lib/auth";
import { db, workspaceApiKeys, workspaces } from "@demokit/db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { createHash } from "crypto";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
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

  const body = await req.json().catch(() => ({}));
  const name = body.name || "Default";

  const rawKey = "dk_" + nanoid(32);
  const keyHash = createHash("sha256").update(rawKey).digest("hex");
  const keyPrefix = rawKey.slice(0, 10);

  await db.insert(workspaceApiKeys).values({
    workspaceId: workspace.id,
    keyHash,
    keyPrefix,
    name,
  });

  return NextResponse.json({ key: rawKey, prefix: keyPrefix });
}
