import "server-only";
import { neon, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleWs } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

function url() {
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error("DATABASE_URL is not set");
  return value;
}

/** Stateless HTTP queries for page rendering (pooled endpoint). */
export const db = drizzleHttp(neon(url()), { schema });

/**
 * WebSocket pool for interactive transactions (request intake, staff updates).
 * Created lazily so static rendering never opens a socket.
 */
let pool: Pool | undefined;
export function txDb() {
  pool ??= new Pool({ connectionString: url(), max: 5 });
  return drizzleWs(pool, { schema });
}

export { schema };
