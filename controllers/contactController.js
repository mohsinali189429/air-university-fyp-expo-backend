import { db } from "../config/db.js";
import { contactTable } from "../models/schema.js";
import nodemailer from "nodemailer";

const ADMIN_EMAIL = "245197@aack.au.edu.pk";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function buildContactEmail({ name, email, subject, message }) {
  const submittedAt = new Date().toLocaleString("en-PK", {
    timeZone: "Asia/Karachi",
    dateStyle: "full",
    timeStyle: "short",
  });

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head><meta charset="UTF-8"/></head>
  <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
      <tr><td align="center">
        <table width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

          <tr>
            <td style="background:linear-gradient(135deg,#1d4ed8,#2563eb);padding:28px 36px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#bfdbfe;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Air University · FYP Expo 2026</p>
              <h1 style="margin:8px 0 0;font-size:20px;font-weight:700;color:#fff;">New Contact Message</h1>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 36px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr><td style="padding:10px 0;border-bottom:1px solid #f1f5f9;">
                  <p style="margin:0;font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Visitor Name</p>
                  <p style="margin:4px 0 0;font-size:15px;color:#1e293b;font-weight:600;">${name}</p>
                </td></tr>
                <tr><td style="padding:10px 0;border-bottom:1px solid #f1f5f9;">
                  <p style="margin:0;font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Visitor Email</p>
                  <p style="margin:4px 0 0;font-size:15px;color:#1e293b;">
                    <a href="mailto:${email}" style="color:#2563eb;text-decoration:none;">${email}</a>
                  </p>
                </td></tr>
                <tr><td style="padding:10px 0;border-bottom:1px solid #f1f5f9;">
                  <p style="margin:0;font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Subject</p>
                  <p style="margin:4px 0 0;font-size:15px;color:#1e293b;">${subject || "No subject provided"}</p>
                </td></tr>
                <tr><td style="padding:10px 0;border-bottom:1px solid #f1f5f9;">
                  <p style="margin:0;font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Message</p>
                  <p style="margin:4px 0 0;font-size:15px;color:#1e293b;line-height:1.7;white-space:pre-line;">${message}</p>
                </td></tr>
                <tr><td style="padding:10px 0;">
                  <p style="margin:0;font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Submitted At</p>
                  <p style="margin:4px 0 0;font-size:13px;color:#64748b;">${submittedAt}</p>
                </td></tr>
              </table>

              <div style="margin-top:24px;background:#eff6ff;border-left:4px solid #3b82f6;border-radius:0 8px 8px 0;padding:14px 16px;">
                <p style="margin:0;font-size:13px;color:#1e40af;">
                  Reply directly to this email or click the visitor email above to respond.
                </p>
              </div>
            </td>
          </tr>

          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 36px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#94a3b8;">AU FYP Expo 2026 · Contact Form Notification</p>
            </td>
          </tr>

        </table>
      </td></tr>
    </table>
  </body>
  </html>
  `;
}

export async function submitContact(req, res) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email, and message are required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email address." });
    }

    if (message.trim().length < 10) {
      return res.status(400).json({ error: "Message must be at least 10 characters." });
    }

    // Save to database
    const [record] = await db
      .insert(contactTable)
      .values({ name: name.trim(), email: email.trim().toLowerCase(), subject: subject?.trim() || null, message: message.trim() })
      .returning();

    // Send email to admin — non-blocking, failure doesn't affect response
    try {
      await transporter.sendMail({
        from: `"AU FYP Expo 2026 Contact" <${process.env.SMTP_USER}>`,
        to: ADMIN_EMAIL,
        replyTo: email.trim(),
        subject: `Contact Form: ${subject?.trim() || "New message from " + name.trim()}`,
        html: buildContactEmail({ name: name.trim(), email: email.trim(), subject: subject?.trim(), message: message.trim() }),
      });
    } catch (emailErr) {
      console.error("Contact email delivery failed:", emailErr);
      // Still return success — message is saved to DB
    }

    return res.status(201).json({
      success: true,
      message: "Your message has been sent successfully. Our team will contact you shortly.",
      id: record.id,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to submit contact form." });
  }
}

export async function listMessages(req, res) {
  try {
    const messages = await db.select().from(contactTable);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
}