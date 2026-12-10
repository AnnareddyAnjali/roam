import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const rows = await queryDb("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 150");
  return NextResponse.json({ logs: rows });
}
