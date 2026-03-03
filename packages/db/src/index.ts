import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>;

let _db: DrizzleDb | null = null;

export function getDb(): DrizzleDb {
  if (!_db) {
    const sql = neon(process.env.DATABASE_URL!);
    _db = drizzle(sql, { schema });
  }
  return _db;
}

// Proxy that delegates ALL operations to the real Drizzle instance,
// including prototype chain lookups (needed by @auth/drizzle-adapter).
export const db = new Proxy({} as DrizzleDb, {
  get(_target, prop, receiver) {
    const target = getDb();
    const value = Reflect.get(target, prop, target);
    if (typeof value === "function") {
      return value.bind(target);
    }
    return value;
  },
  getPrototypeOf(_target) {
    return Object.getPrototypeOf(getDb());
  },
  has(_target, prop) {
    return Reflect.has(getDb(), prop);
  },
});

export type Database = DrizzleDb;
export * from "./schema";
