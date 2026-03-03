import { auth } from "@/lib/auth";
import { db, workspaces } from "@demokit/db";
import { eq } from "drizzle-orm";
import { getStripe } from "@/lib/stripe";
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
  const { plan } = body;
  const priceId =
    plan === "pro"
      ? process.env.STRIPE_PRICE_PRO!
      : process.env.STRIPE_PRICE_INDIE!;

  const stripe = getStripe();
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { workspaceId: workspace.id },
    success_url: `${appUrl}/billing?success=1`,
    cancel_url: `${appUrl}/billing`,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
