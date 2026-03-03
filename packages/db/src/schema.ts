import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
  primaryKey,
  date,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── NextAuth Tables ────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refreshToken: text("refresh_token"),
    accessToken: text("access_token"),
    expiresAt: integer("expires_at"),
    tokenType: text("token_type"),
    scope: text("scope"),
    idToken: text("id_token"),
    sessionState: text("session_state"),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.provider, table.providerAccountId] }),
  })
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.identifier, table.token] }),
  })
);

// ─── Workspaces ─────────────────────────────────────────────────────────────

export const workspaces = pgTable("workspaces", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  plan: text("plan").notNull().default("free"), // free | indie | pro
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── Subscriptions ───────────────────────────────────────────────────────────

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" })
    .unique(),
  stripeCustomerId: text("stripe_customer_id").notNull(),
  stripePriceId: text("stripe_price_id").notNull(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end", { mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── API Keys ────────────────────────────────────────────────────────────────

export const workspaceApiKeys = pgTable("workspace_api_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  keyHash: text("key_hash").notNull(),
  keyPrefix: text("key_prefix").notNull(),
  name: text("name").notNull().default("Default"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  lastUsedAt: timestamp("last_used_at", { mode: "date" }),
});

// ─── Demos ───────────────────────────────────────────────────────────────────

export const demos = pgTable("demos", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  status: text("status").notNull().default("draft"), // draft | published | archived
  viewCount: integer("view_count").notNull().default(0),
  leadCount: integer("lead_count").notNull().default(0),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── Demo Steps ──────────────────────────────────────────────────────────────

export const demoSteps = pgTable("demo_steps", {
  id: uuid("id").defaultRandom().primaryKey(),
  demoId: uuid("demo_id")
    .notNull()
    .references(() => demos.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  screenshotKey: text("screenshot_key"), // R2 object key
  title: text("title"),
  body: text("body"),
  hotspots: jsonb("hotspots").$type<Array<{
    id: string;
    x: number;
    y: number;
    label: string;
    description: string;
  }>>(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── Demo Analytics ──────────────────────────────────────────────────────────

export const demoAnalytics = pgTable(
  "demo_analytics",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    demoId: uuid("demo_id")
      .notNull()
      .references(() => demos.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    views: integer("views").notNull().default(0),
    completions: integer("completions").notNull().default(0),
    leads: integer("leads").notNull().default(0),
  },
  (table) => ({
    demoDateUnique: unique("demo_analytics_demo_date_unique").on(table.demoId, table.date),
  })
);

// ─── Demo Leads ──────────────────────────────────────────────────────────────

export const demoLeads = pgTable("demo_leads", {
  id: uuid("id").defaultRandom().primaryKey(),
  demoId: uuid("demo_id")
    .notNull()
    .references(() => demos.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  capturedAt: timestamp("captured_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── Relations ───────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
  accounts: many(accounts),
  sessions: many(sessions),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, { fields: [workspaces.ownerId], references: [users.id] }),
  demos: many(demos),
  apiKeys: many(workspaceApiKeys),
  subscription: one(subscriptions, {
    fields: [workspaces.id],
    references: [subscriptions.workspaceId],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [subscriptions.workspaceId],
    references: [workspaces.id],
  }),
}));

export const workspaceApiKeysRelations = relations(workspaceApiKeys, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceApiKeys.workspaceId],
    references: [workspaces.id],
  }),
}));

export const demosRelations = relations(demos, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [demos.workspaceId],
    references: [workspaces.id],
  }),
  steps: many(demoSteps),
  analytics: many(demoAnalytics),
  leads: many(demoLeads),
}));

export const demoStepsRelations = relations(demoSteps, ({ one }) => ({
  demo: one(demos, { fields: [demoSteps.demoId], references: [demos.id] }),
}));

export const demoAnalyticsRelations = relations(demoAnalytics, ({ one }) => ({
  demo: one(demos, { fields: [demoAnalytics.demoId], references: [demos.id] }),
}));

export const demoLeadsRelations = relations(demoLeads, ({ one }) => ({
  demo: one(demos, { fields: [demoLeads.demoId], references: [demos.id] }),
}));
