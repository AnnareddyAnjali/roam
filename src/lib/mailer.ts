import nodemailer from "nodemailer";
import { queryDb } from "@/lib/db";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailOptions): Promise<{
  sent: boolean;
  reason?: string;
}> {
  try {
    const rows = await queryDb<{ key: string; value: string }>(
      "SELECT key, value FROM site_settings WHERE key IN ('smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'organization_name')"
    );
    const map: Record<string, string> = {};
    for (const r of rows) map[r.key] = r.value;

    const host = map.smtp_host || process.env.SMTP_HOST || "";
    const port = Number(map.smtp_port || process.env.SMTP_PORT || 587);
    const user = map.smtp_user || process.env.SMTP_USER || "";
    const pass = map.smtp_pass || process.env.SMTP_PASS || "";
    const fromName = map.organization_name || "Roam & Rest";

    if (!host || !user || !pass) {
      await queryDb(
        `INSERT INTO audit_logs (user_name, action, details)
         VALUES ('Mailer', 'email_queued_no_smtp', $1::jsonb)`,
        [JSON.stringify({ to, subject })]
      );
      return { sent: false, reason: "SMTP credentials not configured in System Settings" };
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"${fromName}" <${user}>`,
      to,
      subject,
      html,
    });

    await queryDb(
      `INSERT INTO audit_logs (user_name, action, details)
       VALUES ('Mailer', 'email_sent', $1::jsonb)`,
      [JSON.stringify({ to, subject })]
    );

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Email failed";
    return { sent: false, reason: message };
  }
}
