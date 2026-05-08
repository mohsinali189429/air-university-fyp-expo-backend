import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ─── Shared Email Wrapper ─────────────────────────────────────────────────────

function buildEmailWrapper(bodyContent) {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Air University FYP Expo 2026</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:40px 16px;">
      <tr>
        <td align="center">
          <table width="100%" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

            <!-- Header -->
            <tr>
              <td style="background:linear-gradient(135deg,#1d4ed8,#2563eb);padding:32px 40px;text-align:center;">
                <p style="margin:0;font-size:13px;color:#bfdbfe;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Air University</p>
                <h1 style="margin:8px 0 4px;font-size:22px;font-weight:700;color:#ffffff;">FYP Expo 2026</h1>
                <p style="margin:0;font-size:13px;color:#93c5fd;">Final Year Project Exhibition Platform</p>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:36px 40px;">
                ${bodyContent}
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 40px;text-align:center;">
                <p style="margin:0 0 4px;font-size:12px;color:#94a3b8;">This is an automated message from Air University FYP Expo 2026.</p>
                <p style="margin:0;font-size:12px;color:#94a3b8;">Please do not reply to this email.</p>
                <p style="margin:12px 0 0;font-size:12px;color:#cbd5e1;">&copy; 2026 Air University. All rights reserved.</p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

// ─── OTP Verification Email ───────────────────────────────────────────────────

export async function sendVerificationOtpEmail({ toEmail, otp, firstName }) {
  const body = `
    <p style="margin:0 0 8px;font-size:15px;color:#475569;">Hello, <strong style="color:#1e293b;">${firstName}</strong></p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6;">
      Thank you for registering on the Air University FYP Expo 2026 platform.
      Please use the verification code below to confirm your email address.
    </p>

    <!-- OTP Box -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
      <tr>
        <td align="center">
          <div style="display:inline-block;background-color:#eff6ff;border:2px dashed #3b82f6;border-radius:12px;padding:24px 48px;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#3b82f6;letter-spacing:2px;text-transform:uppercase;">Your Verification Code</p>
            <p style="margin:0;font-size:42px;font-weight:700;color:#1d4ed8;letter-spacing:10px;">${otp}</p>
          </div>
        </td>
      </tr>
    </table>

    <!-- Expiry Warning -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td style="background-color:#fefce8;border-left:4px solid #eab308;border-radius:0 8px 8px 0;padding:14px 16px;">
          <p style="margin:0;font-size:13px;color:#854d0e;">
            <strong>⏱ This code expires in 10 minutes.</strong>
            If you did not request this, please ignore this email.
          </p>
        </td>
      </tr>
    </table>

    <!-- Security Note -->
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td style="background-color:#f0fdf4;border-left:4px solid #22c55e;border-radius:0 8px 8px 0;padding:14px 16px;">
          <p style="margin:0;font-size:13px;color:#166534;">
            <strong>🔒 Security Notice:</strong>
            Air University staff will never ask for this code. Do not share it with anyone.
          </p>
        </td>
      </tr>
    </table>
  `;

  await transporter.sendMail({
    from: `"AU FYP Expo 2026" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Verify Your Email — AU FYP Expo 2026",
    html: buildEmailWrapper(body),
  });
}

// ─── Admin Notification: New Registration Pending Approval ─────────────────────

export async function sendAdminRegistrationRequestEmail({
  toEmail,
  student,
}) {
  const body = `
    <p style="margin:0 0 8px;font-size:15px;color:#475569;">Hello Admin,</p>
    <p style="margin:0 0 18px;font-size:15px;color:#475569;line-height:1.6;">
      A new student has completed <strong style="color:#1e293b;">email verification</strong> and is now awaiting approval.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
      <tr>
        <td style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px 20px;">
          <p style="margin:0 0 10px;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:1px;">Student Details</p>
          <p style="margin:0 0 6px;font-size:14px;color:#0f172a;"><strong>Name:</strong> ${student.firstName} ${student.lastName}</p>
          <p style="margin:0 0 6px;font-size:14px;color:#0f172a;"><strong>Email:</strong> ${student.email}</p>
          <p style="margin:0 0 6px;font-size:14px;color:#0f172a;"><strong>Registration ID:</strong> ${student.registrationId}</p>
          <p style="margin:0 0 6px;font-size:14px;color:#0f172a;"><strong>Department:</strong> ${student.department}</p>
          <p style="margin:0;font-size:14px;color:#0f172a;"><strong>Semester:</strong> ${student.semester}</p>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
      <tr>
        <td style="background-color:#eff6ff;border-left:4px solid #3b82f6;border-radius:0 8px 8px 0;padding:14px 16px;">
          <p style="margin:0;font-size:13px;color:#1e40af;line-height:1.6;">
            Please review this request in the Admin Panel under <strong>Approval Queue</strong>.
          </p>
        </td>
      </tr>
    </table>
  `;

  await transporter.sendMail({
    from: `"AU FYP Expo 2026" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "New Registration Pending Approval — AU FYP Expo 2026",
    html: buildEmailWrapper(body),
  });
}

// ─── Password Reset Email ─────────────────────────────────────────────────────

export async function sendPasswordResetEmail({ toEmail, resetUrl }) {
  const body = `
    <p style="margin:0 0 8px;font-size:15px;color:#475569;">Hello,</p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6;">
      We received a request to reset your password for your AU FYP Expo 2026 account.
      Click the button below to set a new password.
    </p>

    <!-- Reset Button -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
      <tr>
        <td align="center">
          <a href="${resetUrl}"
            style="display:inline-block;background-color:#1d4ed8;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 36px;border-radius:8px;">
            Reset My Password
          </a>
        </td>
      </tr>
    </table>

    <!-- Expiry Warning -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td style="background-color:#fefce8;border-left:4px solid #eab308;border-radius:0 8px 8px 0;padding:14px 16px;">
          <p style="margin:0;font-size:13px;color:#854d0e;">
            <strong>⏱ This link expires in 15 minutes.</strong>
            After that you will need to request a new reset link.
          </p>
        </td>
      </tr>
    </table>

    <!-- Security Note -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td style="background-color:#f0fdf4;border-left:4px solid #22c55e;border-radius:0 8px 8px 0;padding:14px 16px;">
          <p style="margin:0;font-size:13px;color:#166534;">
            <strong>🔒 Security Notice:</strong>
            If you did not request a password reset, ignore this email. Your password will not change.
          </p>
        </td>
      </tr>
    </table>

    <!-- Fallback URL -->
    <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6;">
      If the button does not work, copy and paste this link into your browser:<br/>
      <a href="${resetUrl}" style="color:#3b82f6;word-break:break-all;">${resetUrl}</a>
    </p>
  `;

  await transporter.sendMail({
    from: `"AU FYP Expo 2026" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Reset Your Password — AU FYP Expo 2026",
    html: buildEmailWrapper(body),
  });
}

// ─── Registration Approved Email ──────────────────────────────────────────────

export async function sendRegistrationApprovedEmail({ toEmail, firstName }) {
  const loginUrl = `${process.env.CLIENT_ORIGIN}/login`;

  const body = `
    <p style="margin:0 0 8px;font-size:15px;color:#475569;">Hello, <strong style="color:#1e293b;">${firstName}</strong></p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6;">
      We are pleased to inform you that your registration request for the
      AU FYP Expo 2026 platform has been <strong style="color:#16a34a;">approved</strong>.
      You can now log in and access the platform.
    </p>

    <!-- Approved Badge -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
      <tr>
        <td align="center">
          <div style="display:inline-block;background-color:#f0fdf4;border:2px solid #22c55e;border-radius:12px;padding:20px 40px;text-align:center;">
            <p style="margin:0;font-size:28px;">✅</p>
            <p style="margin:8px 0 0;font-size:16px;font-weight:700;color:#16a34a;">Registration Approved</p>
          </div>
        </td>
      </tr>
    </table>

    <!-- Login Button -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td align="center">
          <a href="${loginUrl}"
            style="display:inline-block;background-color:#1d4ed8;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 36px;border-radius:8px;">
            Login to Your Account
          </a>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13px;color:#94a3b8;text-align:center;">
      You can now submit your FYP project and participate in Expo 2026.
    </p>
  `;

  await transporter.sendMail({
    from: `"AU FYP Expo 2026" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Registration Approved — AU FYP Expo 2026",
    html: buildEmailWrapper(body),
  });
}

// ─── Registration Rejected Email ──────────────────────────────────────────────

export async function sendRegistrationRejectedEmail({ toEmail, firstName, rejectionReason }) {
  const body = `
    <p style="margin:0 0 8px;font-size:15px;color:#475569;">Hello, <strong style="color:#1e293b;">${firstName}</strong></p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6;">
      We regret to inform you that your registration request for the
      AU FYP Expo 2026 platform has been <strong style="color:#dc2626;">rejected</strong>.
    </p>

    <!-- Rejection Reason Box -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
      <tr>
        <td style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:20px 24px;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#dc2626;text-transform:uppercase;letter-spacing:1px;">Reason for Rejection</p>
          <p style="margin:0;font-size:15px;color:#7f1d1d;line-height:1.6;">${rejectionReason}</p>
        </td>
      </tr>
    </table>

    <!-- Info Note -->
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td style="background-color:#eff6ff;border-left:4px solid #3b82f6;border-radius:0 8px 8px 0;padding:14px 16px;">
          <p style="margin:0;font-size:13px;color:#1e40af;line-height:1.6;">
            If you believe this is a mistake or need further clarification,
            please contact the Expo administration team directly.
          </p>
        </td>
      </tr>
    </table>
  `;

  await transporter.sendMail({
    from: `"AU FYP Expo 2026" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Registration Status Update — AU FYP Expo 2026",
    html: buildEmailWrapper(body),
  });
}

// ─── Project Approved Email ───────────────────────────────────────────────────

export async function sendProjectApprovedEmail({ toEmail, firstName, projectTitle }) {
  const projectsUrl = `${process.env.CLIENT_ORIGIN}/projects`;

  const body = `
    <p style="margin:0 0 8px;font-size:15px;color:#475569;">Hello, <strong style="color:#1e293b;">${firstName}</strong></p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6;">
      Great news! Your project has been reviewed and
      <strong style="color:#16a34a;">approved</strong> for the AU FYP Expo 2026.
      It is now publicly visible on the platform.
    </p>

    <!-- Project Title Box -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
      <tr>
        <td style="background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px 24px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#16a34a;text-transform:uppercase;letter-spacing:1px;">Approved Project</p>
          <p style="margin:0;font-size:17px;font-weight:700;color:#14532d;">${projectTitle}</p>
        </td>
      </tr>
    </table>

    <!-- View Button -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td align="center">
          <a href="${projectsUrl}"
            style="display:inline-block;background-color:#1d4ed8;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 36px;border-radius:8px;">
            View Projects Showcase
          </a>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13px;color:#94a3b8;text-align:center;">
      Congratulations on making it to the Expo showcase!
    </p>
  `;

  await transporter.sendMail({
    from: `"AU FYP Expo 2026" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Project Approved — AU FYP Expo 2026",
    html: buildEmailWrapper(body),
  });
}

// ─── Project Rejected Email ───────────────────────────────────────────────────

export async function sendProjectRejectedEmail({ toEmail, firstName, projectTitle, rejectionReason }) {
  const body = `
    <p style="margin:0 0 8px;font-size:15px;color:#475569;">Hello, <strong style="color:#1e293b;">${firstName}</strong></p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6;">
      Your project submission has been reviewed. Unfortunately it was
      <strong style="color:#dc2626;">not approved</strong> at this time.
      Please review the feedback below and resubmit after making the necessary changes.
    </p>

    <!-- Project Title -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
      <tr>
        <td style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px 24px;">
          <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:1px;">Project</p>
          <p style="margin:0;font-size:16px;font-weight:700;color:#1e293b;">${projectTitle}</p>
        </td>
      </tr>
    </table>

    <!-- Rejection Reason -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
      <tr>
        <td style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:20px 24px;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#dc2626;text-transform:uppercase;letter-spacing:1px;">Feedback from Admin</p>
          <p style="margin:0;font-size:15px;color:#7f1d1d;line-height:1.6;">${rejectionReason}</p>
        </td>
      </tr>
    </table>

    <!-- Info Note -->
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td style="background-color:#eff6ff;border-left:4px solid #3b82f6;border-radius:0 8px 8px 0;padding:14px 16px;">
          <p style="margin:0;font-size:13px;color:#1e40af;line-height:1.6;">
            You can log in to your dashboard, edit your project based on the feedback above,
            and resubmit it for approval.
          </p>
        </td>
      </tr>
    </table>
  `;

  await transporter.sendMail({
    from: `"AU FYP Expo 2026" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Project Submission Update — AU FYP Expo 2026",
    html: buildEmailWrapper(body),
  });
}