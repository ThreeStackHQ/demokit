import { db, demos } from "@demokit/db";
import { eq } from "drizzle-orm";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getR2 } from "@/lib/r2";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(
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
    with: {
      steps: {
        orderBy: (s: any, { asc }: any) => [asc(s.position)],
      },
      workspace: true,
    },
  });

  if (!demo || demo.status !== "published") {
    return NextResponse.json(
      { error: "Demo not found" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  // Generate presigned URLs (1h)
  const r2 = getR2();
  const steps = (demo as any).steps ?? [];
  const stepsWithUrls = await Promise.all(
    steps.map(async (step: any) => {
      let screenshotUrl: string | null = null;
      if (step.screenshotKey) {
        screenshotUrl = await getSignedUrl(
          r2,
          new GetObjectCommand({
            Bucket: process.env.R2_BUCKET!,
            Key: step.screenshotKey,
          }),
          { expiresIn: 3600 }
        );
      }
      return { ...step, screenshotUrl };
    })
  );

  // Increment viewCount async (fire and forget)
  db.update(demos)
    .set({ viewCount: ((demo.viewCount ?? 0) + 1) })
    .where(eq(demos.id, demo.id))
    .catch(() => {});

  const workspace = (demo as any).workspace;

  return NextResponse.json(
    {
      demo: {
        id: demo.id,
        title: demo.title,
        slug: demo.slug,
        status: demo.status,
        steps: stepsWithUrls,
      },
      workspace: { name: workspace?.name },
    },
    { headers: CORS_HEADERS }
  );
}
