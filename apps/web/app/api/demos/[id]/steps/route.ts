import { auth } from "@/lib/auth";
import { db, demos, demoSteps, workspaces } from "@demokit/db";
import { eq, and, count } from "drizzle-orm";
import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2 } from "@/lib/r2";
import { nanoid } from "nanoid";

const MAGIC_BYTES = {
  jpeg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
  webp: [0x52, 0x49, 0x46, 0x46],
  gif: [0x47, 0x49, 0x46, 0x38],
} as const;

function detectMimeType(buffer: Uint8Array): string | null {
  const bytes = Array.from(buffer.slice(0, 12));
  if (MAGIC_BYTES.jpeg.every((b, i) => bytes[i] === b)) return "image/jpeg";
  if (MAGIC_BYTES.png.every((b, i) => bytes[i] === b)) return "image/png";
  if (MAGIC_BYTES.webp.every((b, i) => bytes[i] === b)) return "image/webp";
  if (MAGIC_BYTES.gif.every((b, i) => bytes[i] === b)) return "image/gif";
  return null;
}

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
    where: and(eq(demos.id, params.id), eq(demos.workspaceId, workspace.id)),
  });
  if (!demo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get("image") as File | null;
  if (!file) {
    return NextResponse.json({ error: "Image required" }, { status: 400 });
  }

  // 10MB limit
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Image must be under 10MB" },
      { status: 400 }
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const mimeType = detectMimeType(buffer);
  if (!mimeType) {
    return NextResponse.json(
      { error: "Invalid image format. Must be JPEG, PNG, WebP, or GIF" },
      { status: 400 }
    );
  }

  const ext =
    mimeType === "image/jpeg"
      ? "jpg"
      : mimeType === "image/png"
        ? "png"
        : mimeType === "image/gif"
          ? "gif"
          : "webp";
  const key = `demos/${params.id}/${nanoid()}.${ext}`;

  const r2 = getR2();
  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET!,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    })
  );

  // Get next position
  const [result] = await db
    .select({ count: count() })
    .from(demoSteps)
    .where(eq(demoSteps.demoId, params.id));

  const [step] = await db
    .insert(demoSteps)
    .values({
      demoId: params.id,
      position: Number(result.count),
      screenshotKey: key,
      title: (formData.get("title") as string) || "",
      body: (formData.get("body") as string) || "",
    })
    .returning();

  return NextResponse.json({ step }, { status: 201 });
}
