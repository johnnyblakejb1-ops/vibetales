// ============================================================
// ACT4 order API — emails each order to the store owner's
// Gmail, exactly like the original PHP store did with
// PHPMailer (send_order_email.php), but as a Vercel function.
// Credentials: prefer env vars ORDER_GMAIL_USER /
// ORDER_GMAIL_APP_PASS; fallback mirrors the values already
// stored in the repo's includes/send_order_email.php.
// ============================================================
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

type OrderItem = { name: string; qty: number; price: number; supplier?: string };
type OrderBody = {
  items: OrderItem[];
  name: string;
  phone: string;
  address?: string;
  payment?: string;
  zone?: { name: string; areas?: string; price: number; days: string } | null;
  transport?: number | null;
  discount?: number;
  couponCode?: string;
  total?: number;
  suppliers?: string[];
};

const fcfa = (n: number) => Math.round(n).toLocaleString("en-US") + " XAF";

export async function POST(req: Request) {
  let body: OrderBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad JSON" }, { status: 400 });
  }

  const { items, name, phone } = body || {};
  if (!Array.isArray(items) || items.length === 0 || !name?.trim() || !phone?.trim()) {
    return NextResponse.json({ ok: false, error: "Missing items, name or phone" }, { status: 400 });
  }

  const itemsTotal = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);
  const transport = body.transport ?? (body.zone ? body.zone.price : 0);
  const discount = body.discount ?? 0;
  const grand = body.total ?? itemsTotal + transport - discount;
  const orderId = "ACT4-" + Date.now().toString(36).toUpperCase();
  const dest = body.zone ? `${body.zone.name} · ${body.zone.days}` : "destination not set";
  const shipFrom = (body.suppliers && body.suppliers.length ? body.suppliers : ["ACT4 (Yaoundé — Rue 1.075)"]).join(" + ");

  const rows = items
    .map(
      (i) => `<tr>
        <td style="padding:8px 10px;border-bottom:1px solid #eee;">${Number(i.qty)}×</td>
        <td style="padding:8px 10px;border-bottom:1px solid #eee;">${escapeHtml(i.name)}${i.supplier ? ` <span style="color:#888;font-size:12px;">(${escapeHtml(i.supplier)})</span>` : ""}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right;">${fcfa(Number(i.price) || 0)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right;font-weight:bold;">${fcfa((Number(i.price) || 0) * (Number(i.qty) || 0))}</td>
      </tr>`
    )
    .join("");

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;background:#fff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#7c3aed,#0891b2);color:#fff;padding:20px 24px;">
      <h2 style="margin:0;">🛍 New ${escapeHtml(process.env.STORE_NAME || "ACT4")} order — ${orderId}</h2>
      <p style="margin:6px 0 0;font-size:13px;opacity:.9;">Placed ${new Date().toLocaleString("en-GB", { timeZone: "Africa/Lagos" })} (West Africa Time)</p>
    </div>
    <div style="padding:20px 24px;">
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <tr>
          <td style="padding:6px 10px;color:#555;width:40%;">Customer</td>
          <td style="padding:6px 10px;font-weight:bold;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding:6px 10px;color:#555;">Phone</td>
          <td style="padding:6px 10px;font-weight:bold;">${escapeHtml(phone)}</td>
        </tr>
        <tr>
          <td style="padding:6px 10px;color:#555;">Delivery destination</td>
          <td style="padding:6px 10px;font-weight:bold;">${escapeHtml(dest)}${body.zone?.areas ? `<br><span style="font-size:12px;color:#888;">${escapeHtml(body.zone.areas)}</span>` : ""}</td>
        </tr>
        <tr>
          <td style="padding:6px 10px;color:#555;">Address</td>
          <td style="padding:6px 10px;">${escapeHtml(body.address || "—")}</td>
        </tr>
        <tr>
          <td style="padding:6px 10px;color:#555;">Payment</td>
          <td style="padding:6px 10px;">${escapeHtml(body.payment || "MTN MoMo")}</td>
        </tr>
        <tr>
          <td style="padding:6px 10px;color:#555;">Goods ship from</td>
          <td style="padding:6px 10px;">${escapeHtml(shipFrom)}</td>
        </tr>
      </table>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <tr style="background:#f8f9fa;">
          <th style="padding:8px 10px;text-align:left;">Qty</th>
          <th style="padding:8px 10px;text-align:left;">Item</th>
          <th style="padding:8px 10px;text-align:right;">Unit</th>
          <th style="padding:8px 10px;text-align:right;">Subtotal</th>
        </tr>
        ${rows}
      </table>
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:6px 10px;color:#555;">Items</td><td style="padding:6px 10px;text-align:right;font-weight:bold;">${fcfa(itemsTotal)}</td></tr>
        <tr><td style="padding:6px 10px;color:#555;">Transport — ${escapeHtml(dest)}</td><td style="padding:6px 10px;text-align:right;font-weight:bold;color:${transport === 0 ? "#0891b2" : "#111"};">${transport === 0 ? "FREE" : fcfa(transport)}</td></tr>
        ${discount > 0 ? `<tr><td style="padding:6px 10px;color:#059669;">Coupon ${escapeHtml(body.couponCode || "")}</td><td style="padding:6px 10px;text-align:right;font-weight:bold;color:#059669;">− ${fcfa(discount)}</td></tr>` : ""}
        <tr style="border-top:2px solid #7c3aed;">
          <td style="padding:10px;font-weight:bold;font-size:16px;">TOTAL</td>
          <td style="padding:10px;text-align:right;font-weight:bold;font-size:18px;color:#7c3aed;">${fcfa(grand)}</td>
        </tr>
      </table>
      <p style="font-size:12px;color:#888;margin-top:16px;">Reply to this email or call the customer on ${escapeHtml(phone)} to confirm delivery.</p>
    </div>
  </div>`;

  try {
    const user = process.env.ORDER_GMAIL_USER || "johnnyblakejb1@gmail.com";
    const pass = process.env.ORDER_GMAIL_APP_PASS || "sfcc nvjl lrwe goro";
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: `"${process.env.STORE_NAME || "ACT4 Onlineshop"}" <${user}>`,
      to: process.env.ORDER_GMAIL_TO || user,
      replyTo: `${name} <${phone.includes("@") ? phone : user}>`,
      subject: `🛍 ACT4 Order ${orderId} — ${name} — ${fcfa(grand)}`,
      text:
        `Order ${orderId}\nCustomer: ${name} (${phone})\nDestination: ${dest}\n` +
        items.map((i) => `${i.qty}x ${i.name} — ${fcfa((Number(i.price) || 0) * (Number(i.qty) || 0))}`).join("\n") +
        `\nItems: ${fcfa(itemsTotal)} | Transport: ${transport === 0 ? "FREE" : fcfa(transport)}` +
        (discount > 0 ? ` | Coupon ${body.couponCode}: -${fcfa(discount)}` : "") +
        `\nTOTAL: ${fcfa(grand)}\nAddress: ${body.address || "-"}`,
      html,
    });
    return NextResponse.json({ ok: true, orderId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "mailer failed";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c)
  );
}
