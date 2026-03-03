export type Plan = "free" | "indie" | "pro";

export const PLAN_LIMITS = {
  free: { maxDemos: 3, leadCapture: false },
  indie: { maxDemos: 20, leadCapture: true },
  pro: { maxDemos: Infinity, leadCapture: true },
} as const;

export function getPlanLimits(plan: string) {
  return PLAN_LIMITS[plan as Plan] ?? PLAN_LIMITS.free;
}

export const UPGRADE_URL = "/billing";
