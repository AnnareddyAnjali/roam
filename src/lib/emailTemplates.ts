export interface EmailTemplateData {
  guestName?: string;
  bookingId?: string;
  hotelName?: string;
  location?: string;
  roomType?: string;
  checkIn?: string;
  checkOut?: string;
  bookingAmount?: string | number;
  amountPaid?: string | number;
  cancellationCharge?: string | number;
  refundAmount?: string | number;
  refundStatus?: string;
  refundId?: string;
  processingTime?: string;
  reason?: string;
  whatsapp?: string;
  email?: string;
  ticketId?: string;
  category?: string;
  priority?: string;
  createdOn?: string;
  subject?: string;
  description?: string;
  expectedResponse?: string;
  response?: string;
  status?: string;
  previousStatus?: string;
  currentStatus?: string;
  updateText?: string;
  nextAction?: string;
  expectedUpdate?: string;
  resolution?: string;
  replyDays?: string;
  partnerName?: string;
  actionRequired?: string;
  responseBy?: string;
}

const HEADER = (badge: string) => `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
    <div style="background: #0f1f3d; color: #ffffff; padding: 24px 28px;">
      <div style="font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">ROAM<span style="color:#f06a50;">&amp;</span>REST</div>
      <div style="font-size: 12px; color: #cbd5e1; margin-top: 2px;">From roam to room, stress-free.</div>
      <div style="display: inline-block; margin-top: 12px; background: #f06a50; color: #fff; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase;">${badge}</div>
    </div>
    <div style="padding: 28px; color: #1e293b; font-size: 14px; line-height: 1.6;">
`;

const FOOTER = (whatsapp = "+91 98765 43210", email = "support@roamandrest.in") => `
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="font-size: 13px; color: #475569; margin: 0 0 8px;">If you need any assistance, please contact:</p>
      <p style="font-size: 13px; margin: 0;">📱 WhatsApp: <strong>${whatsapp}</strong> &nbsp;|&nbsp; 📧 Email: <strong>${email}</strong></p>
      <p style="font-size: 13px; color: #0f1f3d; font-weight: 700; margin-top: 16px;">Roam&amp;Rest Support Team<br/><span style="font-weight: 400; color: #64748b; font-size: 12px;">From roam to room, stress-free.</span></p>
    </div>
  </div>
`;

export function renderCustomerCancellationEmail(d: EmailTemplateData): string {
  return `${HEADER("BOOKING CANCELLED")}
    <p>Hello <strong>${d.guestName || "Guest"}</strong> 👋</p>
    <p>Your booking has been successfully cancelled as requested.</p>
    <h3 style="color:#0f1f3d; margin-top:20px;">🏨 BOOKING DETAILS</h3>
    <p>
      <strong>Booking ID:</strong> ${d.bookingId}<br/>
      <strong>Hotel:</strong> ${d.hotelName}<br/>
      <strong>Location:</strong> ${d.location || "India"}<br/>
      <strong>Room Type:</strong> ${d.roomType || "Standard Room"}<br/>
      <strong>Check-in:</strong> ${d.checkIn}<br/>
      <strong>Check-out:</strong> ${d.checkOut}
    </p>
    <h3 style="color:#0f1f3d; margin-top:20px;">💳 PAYMENT DETAILS</h3>
    <p>
      <strong>Booking Amount:</strong> ₹${d.bookingAmount}<br/>
      <strong>Amount Paid:</strong> ₹${d.amountPaid}<br/>
      <strong>Cancellation Charge:</strong> ₹${d.cancellationCharge || 0}<br/>
      <strong>Refund Amount:</strong> ₹${d.refundAmount || 0}<br/>
      <strong>Refund Status:</strong> ${d.refundStatus || "Initiated"}
    </p>
    <h3 style="color:#0f1f3d; margin-top:20px;">🔄 REFUND INFORMATION</h3>
    <p>Your refund of <strong>₹${d.refundAmount || 0}</strong> has been initiated to your original payment method.<br/>
    <strong>Refund Reference ID:</strong> ${d.refundId || "REF-" + d.bookingId}<br/>
    <strong>Expected Processing Time:</strong> ${d.processingTime || "5–7"} business days</p>
    <h3 style="color:#0f1f3d; margin-top:20px;">📌 CANCELLATION REASON</h3>
    <p>${d.reason || "Customer Requested Cancellation"}</p>
    <p>Thank you for choosing Roam&amp;Rest ❤️</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}

export function renderHotelCancellationEmail(d: EmailTemplateData): string {
  return `${HEADER("⚠️ BOOKING CANCELLED BY HOTEL")}
    <p>Hello <strong>${d.guestName || "Guest"}</strong>,</p>
    <p>We regret to inform you that <strong>${d.hotelName}</strong> has cancelled your confirmed booking. We sincerely apologize for the inconvenience caused.</p>
    <h3 style="color:#0f1f3d;">🧾 BOOKING DETAILS</h3>
    <p>
      <strong>Booking ID:</strong> ${d.bookingId}<br/>
      <strong>Hotel:</strong> ${d.hotelName}<br/>
      <strong>Room Type:</strong> ${d.roomType || "Standard Room"}<br/>
      <strong>Check-in:</strong> ${d.checkIn}<br/>
      <strong>Check-out:</strong> ${d.checkOut}<br/>
      <strong>Booking Amount:</strong> ₹${d.bookingAmount}<br/>
      <strong>Amount Paid:</strong> ₹${d.amountPaid}
    </p>
    <h3 style="color:#0f1f3d;">💰 REFUND</h3>
    <p>
      <strong>Refund Amount:</strong> ₹${d.refundAmount}<br/>
      <strong>Refund Status:</strong> ${d.refundStatus || "Initiated"}<br/>
      <strong>Refund Reference ID:</strong> ${d.refundId || "REF-" + d.bookingId}<br/>
      The refund will be processed to your original payment method and may take ${d.processingTime || "5–7"} business days.
    </p>
    <h3 style="color:#0f1f3d;">🏨 CANCELLATION REASON</h3>
    <p>${d.reason || "Operational Issue / Property Unavailable"}</p>
    <h3 style="color:#0f1f3d;">❤️ WE'RE HERE TO HELP</h3>
    <p>Our support team can assist you with: Finding an alternative hotel · Rebooking your stay · Refund assistance.</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}

export function renderTicketCreatedEmail(d: EmailTemplateData): string {
  return `${HEADER("🎫 SUPPORT TICKET CREATED")}
    <p>Hello <strong>${d.guestName || "Customer"}</strong> 👋</p>
    <p>Your support request has been successfully received.</p>
    <p>
      <strong>Ticket ID:</strong> ${d.ticketId}<br/>
      <strong>Booking ID:</strong> ${d.bookingId || "N/A"}<br/>
      <strong>Category:</strong> ${d.category || "Booking"}<br/>
      <strong>Priority:</strong> ${d.priority || "Normal"}<br/>
      <strong>Created On:</strong> ${d.createdOn || new Date().toLocaleString("en-IN")}
    </p>
    <h3 style="color:#0f1f3d;">📝 YOUR REQUEST</h3>
    <p><strong>Subject:</strong> ${d.subject}</p>
    <p>${d.description}</p>
    <p>Our support team is reviewing your request. <strong>Expected Response:</strong> Within ${d.expectedResponse || "4"} hours.</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}

export function renderQueryResponseEmail(d: EmailTemplateData): string {
  return `${HEADER("❓ CUSTOMER QUERY")}
    <p>Hello <strong>${d.guestName || "Customer"}</strong> 👋</p>
    <p>Thank you for contacting Roam&amp;Rest.</p>
    <p><strong>Ticket ID:</strong> ${d.ticketId}<br/><strong>Query:</strong> ${d.subject}</p>
    <h3 style="color:#0f1f3d;">Your Question</h3>
    <p>${d.description}</p>
    <h3 style="color:#0f1f3d;">Our Response</h3>
    <p>${d.response}</p>
    <p><strong>Status:</strong> ${d.status === "resolved" ? "🟢 Resolved" : "🟡 Open"}</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}

export function renderCustomerIssueEmail(d: EmailTemplateData): string {
  return `${HEADER("⚠️ ISSUE REPORTED")}
    <p>Hello <strong>${d.guestName || "Customer"}</strong>,</p>
    <p>We&apos;re sorry that you experienced an issue with your booking. Your issue has been registered with our support team.</p>
    <p>
      <strong>Ticket ID:</strong> ${d.ticketId}<br/>
      <strong>Booking ID:</strong> ${d.bookingId || "N/A"}<br/>
      <strong>Hotel:</strong> ${d.hotelName || "Partner Property"}<br/>
      <strong>Issue Category:</strong> ${d.category || "Hotel Service"}<br/>
      <strong>Priority:</strong> ${d.priority || "High"}
    </p>
    <h3 style="color:#0f1f3d;">📝 ISSUE DETAILS</h3>
    <p>${d.description}</p>
    <h3 style="color:#0f1f3d;">🔎 CURRENT STATUS</h3>
    <p><strong>Status:</strong> ${d.currentStatus || "Open"}</p>
    <p>Our team is coordinating with the concerned property and will update you through this ticket.</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}

export function renderVendorSupportTicketEmail(d: EmailTemplateData): string {
  return `${HEADER("🏨 PARTNER SUPPORT TICKET")}
    <p>Hello <strong>${d.partnerName || "Hotel Partner"}</strong>,</p>
    <p>A support request has been raised regarding a booking/property.</p>
    <p>
      <strong>Ticket ID:</strong> ${d.ticketId}<br/>
      <strong>Booking ID:</strong> ${d.bookingId || "N/A"}<br/>
      <strong>Hotel:</strong> ${d.hotelName || "Your Property"}<br/>
      <strong>Issue Type:</strong> ${d.category || "Booking"}<br/>
      <strong>Priority:</strong> ${d.priority || "High"}
    </p>
    <h3 style="color:#0f1f3d;">ISSUE / REQUEST</h3>
    <p>${d.description}</p>
    <h3 style="color:#0f1f3d;">ACTION REQUIRED FROM HOTEL</h3>
    <p>${d.actionRequired || "Please review and respond via your Vendor Desk."}</p>
    <p><strong>Response Required By:</strong> ${d.responseBy || "Within 4 hours"}</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}

export function renderTicketStatusUpdateEmail(d: EmailTemplateData): string {
  return `${HEADER("🔄 SUPPORT TICKET UPDATE")}
    <p>Hello <strong>${d.guestName || "Customer"}</strong> 👋</p>
    <p>Here is an update regarding your support request.</p>
    <p>
      <strong>Ticket ID:</strong> ${d.ticketId}<br/>
      <strong>Booking ID:</strong> ${d.bookingId || "N/A"}<br/>
      <strong>Previous Status:</strong> ${d.previousStatus || "Open"}<br/>
      <strong>Current Status:</strong> 🟡 ${d.currentStatus || "Under Investigation"}
    </p>
    <h3 style="color:#0f1f3d;">UPDATE</h3>
    <p>${d.updateText}</p>
    <p><strong>Next Action:</strong> ${d.nextAction || "Coordinating with hotel team"}</p>
    <p><strong>Expected Update:</strong> ${d.expectedUpdate || "Within 24 hours"}</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}

export function renderIssueResolvedEmail(d: EmailTemplateData): string {
  return `${HEADER("✅ SUPPORT TICKET RESOLVED")}
    <p>Hello <strong>${d.guestName || "Customer"}</strong> 👋</p>
    <p>Your support request has been successfully resolved.</p>
    <p>
      <strong>Ticket ID:</strong> ${d.ticketId}<br/>
      <strong>Booking ID:</strong> ${d.bookingId || "N/A"}
    </p>
    <h3 style="color:#0f1f3d;">ISSUE</h3>
    <p>${d.description}</p>
    <h3 style="color:#0f1f3d;">RESOLUTION</h3>
    <p>${d.resolution}</p>
    <p><strong>Status:</strong> 🟢 RESOLVED</p>
    <p>If you believe the issue has not been resolved, please reply within ${d.replyDays || "3"} days and mention your Ticket ID.</p>
    <p>Thank you for choosing Roam&amp;Rest ❤️</p>
  ${FOOTER(d.whatsapp, d.email)}`;
}
