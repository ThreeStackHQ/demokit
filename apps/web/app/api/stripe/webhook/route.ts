import { db, workspaces, subscriptions } from "@demokit/db";
import { eq } from "drizzle-orm";
import { getStripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const getPlanFromPriceId = (priceId: string): string => {
    if (priceId === process.env.STRIPE_PRICE_PRO) return "pro";
    if (priceId === process.env.STRIPE_PRICE_INDIE) return "indie";
    return "free";
  };

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated"
  ) {
    const sub = event.data.object as Stripe.Subscription;
    const workspaceId = sub.metadata?.workspaceId;
    if (!workspaceId) return NextResponse.json({ received: true });

    const priceId = sub.items.data[0]?.price.id || "";
    const plan = getPlanFromPriceId(priceId);
    const periodEnd = (sub.items.data[0] as any)?.current_period_end
      ?? (sub as any).current_period_end
      ?? Math.floor(Date.now() / 1000) + 30 * 24 * 3600;

    await db
      .insert(subscriptions)
      .values({
        workspaceId,
        stripeCustomerId: sub.customer as string,
        stripeSubscriptionId: sub.id,
        stripePriceId: priceId,
        status: sub.status,
        currentPeriodEnd: new Date(periodEnd * 1000),
      })
      .onConflictDoUpdate({
        target: subscriptions.stripeSubscriptionId,
        set: {
          status: sub.status,
          stripePriceId: priceId,
          currentPeriodEnd: new Date(periodEnd * 1000),
          updatedAt: new Date(),
        },
      });

    await db
      .update(workspaces)
      .set({ plan, updatedAt: new Date() })
      .where(eq(workspaces.id, workspaceId));
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const workspaceId = sub.metadata?.workspaceId;
    if (workspaceId) {
      await db
        .update(workspaces)
        .set({ plan: "free", updatedAt: new Date() })
        .where(eq(workspaces.id, workspaceId));
      await db
        .update(subscriptions)
        .set({ status: "canceled", updatedAt: new Date() })
        .where(eq(subscriptions.workspaceId, workspaceId));
    }
  }

  return NextResponse.json({ received: true });
}
