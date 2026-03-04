import { db, workspaces, demos, demoAnalytics } from "@demokit/db";
import { eq, and, gte } from "drizzle-orm";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { escapeHtml } from "@/lib/escape";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET || "";
  const provided = authHeader?.replace("Bearer ", "") ?? "";

  let authorized = false;
  try {
    if (provided.length > 0 && provided.length === cronSecret.length) {
      authorized = timingSafeEqual(
        Buffer.from(provided),
        Buffer.from(cronSecret)
      );
    }
  } catch {
    authorized = false;
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY!);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const dateStr = sevenDaysAgo.toISOString().split("T")[0];

  const allWorkspaces = await db.query.workspaces.findMany({
    with: { owner: true },
  });

  let processed = 0;

  for (const workspace of allWorkspaces) {
    const owner = (workspace as any).owner;
    if (!owner?.email) continue;

    const allDemos = await db.query.demos.findMany({
      where: eq(demos.workspaceId, workspace.id),
    });
    if (!allDemos.length) continue;

    const demoStats = await Promise.all(
      allDemos.map(async (demo) => {
        const analytics = await db.query.demoAnalytics.findMany({
          where: and(
            eq(demoAnalytics.demoId, demo.id),
            gte(demoAnalytics.date, dateStr)
          ),
        });
        const views7d = analytics.reduce((s, a) => s + (a.views ?? 0), 0);
        const leads7d = analytics.reduce((s, a) => s + (a.leads ?? 0), 0);
        return { demo, views7d, leads7d };
      })
    );

    const top3 = [...demoStats]
      .sort((a, b) => b.views7d - a.views7d)
      .slice(0, 3);
    const totalViews = demoStats.reduce((s, d) => s + d.views7d, 0);
    const totalLeads = demoStats.reduce((s, d) => s + d.leads7d, 0);

    await resend.emails
      .send({
        from: "DemoKit <digest@demokit.io>",
        to: owner.email,
        subject: `📊 Your weekly demo digest — ${totalViews} views this week`,
        html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#0f0f0f;color:#fff">
  <div style="padding:24px 0">
    <h1 style="color:#7c3aed;margin:0 0 8px;font-size:24px">📊 DemoKit Weekly Digest</h1>
    <p style="color:#aaa;margin:0">Here's how your demos performed over the past 7 days.</p>
  </div>
  <div style="background:#1a1a1a;border-radius:12px;padding:20px;margin:16px 0;display:flex;gap:32px">
    <div>
      <p style="color:#aaa;margin:0 0 4px;font-size:14px">Total Views</p>
      <p style="color:#7c3aed;margin:0;font-size:28px;font-weight:700">${totalViews}</p>
    </div>
    <div>
      <p style="color:#aaa;margin:0 0 4px;font-size:14px">Total Leads</p>
      <p style="color:#7c3aed;margin:0;font-size:28px;font-weight:700">${totalLeads}</p>
    </div>
  </div>
  <h3 style="color:#a78bfa;margin:24px 0 12px">🏆 Top Demos</h3>
  ${top3
    .map(
      (d, i) => `
  <div style="background:#1a1a1a;border-radius:8px;padding:14px 16px;margin:8px 0;border-left:3px solid #7c3aed">
    <p style="margin:0;font-weight:600">${i + 1}. ${escapeHtml(d.demo.title)}</p>
    <p style="margin:4px 0 0;color:#aaa;font-size:14px">${d.views7d} views · ${d.leads7d} leads</p>
  </div>`
    )
    .join("")}
  <p style="color:#555;font-size:12px;margin-top:32px;text-align:center">
    DemoKit · Interactive demo platform for indie SaaS
  </p>
</body>
</html>`,
      })
      .catch(() => {});

    processed++;
  }

  return NextResponse.json({ success: true, processed });
}
