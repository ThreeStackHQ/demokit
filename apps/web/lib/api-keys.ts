import { db, workspaceApiKeys, workspaces } from "@demokit/db";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";

export function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

export async function getWorkspaceFromApiKey(key: string) {
  const keyHash = hashKey(key);
  const apiKey = await db.query.workspaceApiKeys.findFirst({
    where: eq(workspaceApiKeys.keyHash, keyHash),
    with: { workspace: true },
  });
  if (!apiKey) return null;

  // Update lastUsedAt (fire and forget)
  db.update(workspaceApiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(workspaceApiKeys.id, apiKey.id))
    .catch(() => {});

  return apiKey.workspace;
}
