import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { getCurrentUser, requireVendorOrAdmin } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import {
  renderTicketCreatedEmail,
  renderCustomerIssueEmail,
  renderTicketStatusUpdateEmail,
  renderIssueResolvedEmail,
} from "@/lib/emailTemplates";

export async function GET(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";

  if (all && ["admin", "hotel_admin", "receptionist", "desk"].includes(session.role)) {
    const rows = await queryDb(
      `SELECT t.*, u.full_name, u.email
       FROM support_tickets t
       LEFT JOIN users u ON u.id = t.user_id
       ORDER BY t.created_at DESC`
    );
    return NextResponse.json({ tickets: rows });
  }

  const rows = await queryDb(
    "SELECT * FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC",
    [session.userId]
  );
  return NextResponse.json({ tickets: rows });
}

export async function POST(request: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  if (!body.subject || !body.message) {
    return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
  }

  const ticketCode = `RR-TKT-${Date.now().toString(36).toUpperCase()}`;
  const category = body.category || "Booking";
  const priority = body.priority || "Normal";

  const rows = await queryDb(
    `INSERT INTO support_tickets (user_id, ticket_code, booking_code, category, priority, subject, message)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [session.userId, ticketCode, body.booking_code || null, category, priority, body.subject, body.message]
  );

  const html =
    category === "Complaint" || category === "Hotel Service"
      ? renderCustomerIssueEmail({
          guestName: session.fullName,
          ticketId: ticketCode,
          bookingId: body.booking_code || "N/A",
          category,
          priority,
          description: body.message,
          currentStatus: "Open",
        })
      : renderTicketCreatedEmail({
          guestName: session.fullName,
          ticketId: ticketCode,
          bookingId: body.booking_code || "N/A",
          category,
          priority,
          subject: body.subject,
          description: body.message,
        });

  await sendEmail({
    to: session.email,
    subject: `Support Ticket Created (${ticketCode}): ${body.subject}`,
    html,
  });

  return NextResponse.json({ ticket: rows[0] }, { status: 201 });
}

export async function PATCH(request: Request) {
  const staff = await requireVendorOrAdmin();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const prevRows = await queryDb<{
    id: number;
    user_id: number | null;
    ticket_code: string | null;
    booking_code: string | null;
    subject: string;
    message: string;
    status: string;
  }>("SELECT * FROM support_tickets WHERE id = $1 LIMIT 1", [Number(body.id)]);
  const prev = prevRows[0];

  const rows = await queryDb<{ id: number; user_id: number | null; subject: string; status: string }>(
    `UPDATE support_tickets SET
      reply = COALESCE($1, reply),
      status = COALESCE($2, status),
      updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [body.reply ?? null, body.status ?? null, Number(body.id)]
  );

  if (prev?.user_id && (body.reply || body.status)) {
    const users = await queryDb<{ email: string; full_name: string }>(
      "SELECT email, full_name FROM users WHERE id = $1 LIMIT 1",
      [prev.user_id]
    );
    if (users[0]?.email) {
      const code = prev.ticket_code || `RR-TKT-${prev.id}`;
      const newStatus = body.status || prev.status;
      const html =
        newStatus === "resolved"
          ? renderIssueResolvedEmail({
              guestName: users[0].full_name,
              ticketId: code,
              bookingId: prev.booking_code || "N/A",
              description: prev.message,
              resolution: body.reply || "Your issue has been resolved by our support team.",
            })
          : renderTicketStatusUpdateEmail({
              guestName: users[0].full_name,
              ticketId: code,
              bookingId: prev.booking_code || "N/A",
              previousStatus: prev.status,
              currentStatus: newStatus,
              updateText: body.reply || "Your ticket is currently under review.",
            });

      await sendEmail({
        to: users[0].email,
        subject: `Ticket ${newStatus === "resolved" ? "Resolved" : "Update"} (${code}) — Roam & Rest`,
        html,
      });
    }
  }

  return NextResponse.json({ ticket: rows[0] });
}
