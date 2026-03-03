import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db, getDb, workspaces } from "@demokit/db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

// Lazy adapter - only initializes when DATABASE_URL is available
function createAdapter() {
  try {
    if (!process.env.DATABASE_URL) return undefined;
    return DrizzleAdapter(getDb() as any);
  } catch {
    return undefined;
  }
}

const nextAuth = NextAuth({
  adapter: createAdapter(),
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID ?? "dummy",
      clientSecret: process.env.GITHUB_SECRET ?? "dummy",
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "dummy",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "dummy",
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async session({ session, token }: any) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
    async jwt({ token, user }: any) {
      if (user) {
        token.sub = user.id;
        if (process.env.DATABASE_URL) {
          try {
            const existing = await db.query.workspaces.findFirst({
              where: eq(workspaces.ownerId, user.id!),
            });
            if (!existing) {
              const nameBase = (user.name || user.email || "user")
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "-")
                .replace(/-+/g, "-")
                .replace(/^-|-$/g, "")
                .slice(0, 30);
              const slug = nameBase + "-" + nanoid(4);
              await db.insert(workspaces).values({
                name: user.name || user.email || "My Workspace",
                slug,
                ownerId: user.id!,
                plan: "free",
              });
            }
          } catch (err) {
            console.error("Failed to create workspace:", err);
          }
        }
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
  },
});

export const handlers = nextAuth.handlers;
export const auth: any = nextAuth.auth;
export const signIn: any = nextAuth.signIn;
export const signOut: any = nextAuth.signOut;
