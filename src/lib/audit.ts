import { queryDb } from "@/lib/db";
import type { SessionPayload } from "@/lib/auth";

export async function logAudit(
  user: SessionPayload | null,
  action: string,
  details: Record<string, unknown> = {}
) {
  try {
    await queryDb(
      `INSERT INTO audit_logs (user_id, user_name, action, details)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [
        user?.userId || null,
        user?.fullName || "System",
        action,
        JSON.stringify(details),
      ]
    );
  } catch {
    // Non-blocking audit logging
  }
}
