import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

export function getSql() {
  if (!databaseUrl) {
    return null;
  }
  return neon(databaseUrl);
}

export async function queryDb<T = Record<string, unknown>>(
  query: string,
  params: unknown[] = []
): Promise<T[]> {
  const sql = getSql();
  if (!sql) {
    return [];
  }
  const rows = await sql(query, params);
  return rows as T[];
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
