import { queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const logs = await queryDb<{
    id: number;
    user_name: string | null;
    action: string;
    details: Record<string, unknown>;
    created_at: string;
  }>("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-600">Security &amp; Operational Audit Logs</h1>
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {logs.map((l) => (
          <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
            <div>
              <p className="font-mono font-bold text-primary-600">{l.action}</p>
              <p className="text-xs text-slate-500">
                By {l.user_name || "System"} · {JSON.stringify(l.details)}
              </p>
            </div>
            <span className="text-xs text-slate-400">
              {new Date(l.created_at).toLocaleString("en-IN")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
