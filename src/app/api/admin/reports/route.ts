import { NextResponse } from "next/server";
import { queryDb } from "@/lib/db";
import { requireSeoOrAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireSeoOrAdmin();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [kpis, dailyTrend, propertyPerformance, vendorPerformance] = await Promise.all([
    queryDb<{
      total_users: string;
      total_vendors: string;
      total_properties: string;
      total_rooms: string;
      total_bookings: string;
      gross_revenue: string;
      total_commission: string;
      total_refunds: string;
      pending_partners: string;
      open_tickets: string;
      avg_rating: string;
    }>(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
        (SELECT COUNT(*) FROM users WHERE role IN ('hotel_admin', 'receptionist', 'desk')) AS total_vendors,
        (SELECT COUNT(*) FROM hotels) AS total_properties,
        (SELECT COALESCE(SUM(total_rooms_available), 0) FROM rooms) AS total_rooms,
        (SELECT COUNT(*) FROM bookings) AS total_bookings,
        (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE payment_status = 'completed') AS gross_revenue,
        (SELECT COALESCE(SUM(CASE WHEN commission_amount > 0 THEN commission_amount ELSE total_price * 0.15 END), 0) FROM bookings WHERE payment_status = 'completed') AS total_commission,
        (SELECT COALESCE(SUM(refund_amount), 0) FROM bookings WHERE payment_status = 'refunded') AS total_refunds,
        (SELECT COUNT(*) FROM partner_registrations WHERE status = 'pending') AS pending_partners,
        (SELECT COUNT(*) FROM support_tickets WHERE status != 'resolved') AS open_tickets,
        (SELECT COALESCE(ROUND(AVG(rating), 2), 4.5) FROM hotels WHERE is_active = TRUE) AS avg_rating
    `),
    queryDb<{ label: string; bookings: string; revenue: string }>(`
      SELECT
        TO_CHAR(created_at, 'DD Mon') AS label,
        COUNT(*) AS bookings,
        COALESCE(SUM(total_price), 0) AS revenue
      FROM bookings
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at), TO_CHAR(created_at, 'DD Mon')
      ORDER BY DATE(created_at) ASC
    `),
    queryDb<{
      id: number;
      name: string;
      city: string;
      rating: number;
      booking_count: string;
      revenue: string;
    }>(`
      SELECT h.id, h.name, h.city, h.rating,
        COUNT(b.id) AS booking_count,
        COALESCE(SUM(b.total_price), 0) AS revenue
      FROM hotels h
      LEFT JOIN bookings b ON b.hotel_id = h.id AND b.payment_status = 'completed'
      GROUP BY h.id
      ORDER BY revenue DESC
    `),
    queryDb<{
      id: number;
      full_name: string;
      email: string;
      property_count: string;
      booking_count: string;
      revenue: string;
    }>(`
      SELECT u.id, u.full_name, u.email,
        COUNT(DISTINCT h.id) AS property_count,
        COUNT(b.id) AS booking_count,
        COALESCE(SUM(b.total_price), 0) AS revenue
      FROM users u
      LEFT JOIN hotels h ON h.vendor_id = u.id OR h.owner_user_id = u.id
      LEFT JOIN bookings b ON b.hotel_id = h.id AND b.payment_status = 'completed'
      WHERE u.role IN ('hotel_admin', 'receptionist', 'desk')
      GROUP BY u.id
      ORDER BY revenue DESC
    `),
  ]);

  return NextResponse.json({
    kpis: kpis[0],
    dailyTrend,
    propertyPerformance,
    vendorPerformance,
  });
}
