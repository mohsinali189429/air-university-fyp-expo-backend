import bcrypt from "bcrypt";
import crypto from "crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "../config/db.js";
import { usersTable } from "../models/schema.js";
import {
  generateAccessToken,
  generateOtp,
  generatePasswordResetToken,
} from "../utils/auth.js";
import {
  sendPasswordResetEmail,
  sendAdminRegistrationRequestEmail,
  sendVerificationOtpEmail,
} from "../services/emailService.js";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const VALID_DEPARTMENTS = [
  "Computer Science",
  "Electrical & Avionics Engineering",
  "Mechanical & Aerospace Engineering",
  "Business Administration",
];

export async function register(req, res) {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      registrationId,
      department,
      semester,
    } = req.body;

    // Validation
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !registrationId ||
      !department ||
      !semester
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters long" });
    }

    if (!VALID_DEPARTMENTS.includes(department)) {
      return res.status(400).json({ error: "Invalid department selected" });
    }

    const sem = parseInt(semester, 10);
    if (isNaN(sem) || sem < 1 || sem > 8) {
      return res
        .status(400)
        .json({ error: "Semester must be between 1 and 8" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check existing email
    const [existingEmail] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, normalizedEmail))
      .limit(1);

    if (existingEmail) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }

    // Check existing registration ID
    const [existingRegId] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.registrationId, registrationId.trim()))
      .limit(1);

    if (existingRegId) {
      return res
        .status(409)
        .json({ error: "An account with this Registration ID already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const [newUser] = await db
      .insert(usersTable)
      .values({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: normalizedEmail,
        password: passwordHash,
        registrationId: registrationId.trim(),
        department,
        semester: sem,
        verificationOtp: otp,
        verificationOtpExpiresAt: otpExpiry,
      })
      .returning();

    try {
      await sendVerificationOtpEmail({ toEmail: normalizedEmail, otp, firstName: firstName.trim() });
    } catch (emailErr) {
      await db.delete(usersTable).where(eq(usersTable.id, newUser.id));
      console.error(emailErr);
      return res
        .status(500)
        .json({ error: "Failed to send verification OTP email" });
    }

    return res.status(201).json({
      message:
        "Registration successful. Please check your email for the OTP verification code.",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to register user" });
  }
}

export async function verifyEmail(req, res) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [user] = await db
      .select()
      .from(usersTable)
      .where(
        and(
          eq(usersTable.email, normalizedEmail),
          eq(usersTable.verificationOtp, otp),
          gt(usersTable.verificationOtpExpiresAt, new Date())
        )
      )
      .limit(1);

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    await db
      .update(usersTable)
      .set({
        isVerified: true,
        verificationOtp: null,
        verificationOtpExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id));

    // Notify admin (best-effort) that a verified registration is pending approval.
    try {
      const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER;
      if (adminEmail) {
        await sendAdminRegistrationRequestEmail({
          toEmail: adminEmail,
          student: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            registrationId: user.registrationId,
            department: user.department,
            semester: user.semester,
          },
        });
      }
    } catch (notifyErr) {
      console.error("Admin notification email failed:", notifyErr);
    }

    return res.json({
      message:
        "Email verified successfully. Your registration request has been sent for admin approval.",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to verify email" });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, normalizedEmail))
      .limit(1);

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (!user.isVerified) {
      return res
        .status(403)
        .json({ error: "Please verify your email before logging in." });
    }

    if (user.approvalStatus === "pending") {
      return res.status(403).json({
        error:
          "Your registration is awaiting admin approval. You will receive an email once reviewed.",
      });
    }

    if (user.approvalStatus === "rejected") {
      return res.status(403).json({
        error: `Your registration was rejected. Reason: ${user.rejectionReason || "No reason provided."}`,
      });
    }

    const token = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    await db
      .update(usersTable)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(usersTable.id, user.id));

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        department: user.department,
        semester: user.semester,
        registrationId: user.registrationId,
        isVerified: user.isVerified,
        approvalStatus: user.approvalStatus,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to login" });
  }
}

export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, normalizedEmail))
      .limit(1);

    // Avoid user enumeration by keeping response identical.
    const genericResponse = {
      message: "If this email exists, a password reset link has been sent.",
    };

    if (!user) {
      return res.json(genericResponse);
    }

    const { plainToken, hashedToken } = generatePasswordResetToken();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const resetUrl = buildPasswordResetUrl(plainToken);

    await db
      .update(usersTable)
      .set({
        resetPasswordToken: hashedToken,
        resetPasswordExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id));

    try {
      await sendPasswordResetEmail({
        toEmail: user.email,
        resetUrl,
      });
    } catch (emailErr) {
      await db
        .update(usersTable)
        .set({
          resetPasswordToken: null,
          resetPasswordExpiresAt: null,
          updatedAt: new Date(),
        })
        .where(eq(usersTable.id, user.id));

      console.error(emailErr);
      return res.status(500).json({ error: "Failed to send password reset email" });
    }

    return res.json(genericResponse);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to process forgot password request" });
  }
}

export async function verifyResetToken(req, res) {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: "Reset token is required" });
    }

    const { hashedToken } = generatePasswordResetTokenFromExisting(token);

    const [user] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(
        and(
          eq(usersTable.resetPasswordToken, hashedToken),
          gt(usersTable.resetPasswordExpiresAt, new Date())
        )
      )
      .limit(1);

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    return res.json({ message: "Reset token is valid" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to verify reset token" });
  }
}

export async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: "Reset token and password are required" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters long" });
    }

    const { hashedToken } = generatePasswordResetTokenFromExisting(token);

    const [user] = await db
      .select()
      .from(usersTable)
      .where(
        and(
          eq(usersTable.resetPasswordToken, hashedToken),
          gt(usersTable.resetPasswordExpiresAt, new Date())
        )
      )
      .limit(1);

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await db
      .update(usersTable)
      .set({
        password: passwordHash,
        resetPasswordToken: null,
        resetPasswordExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id));

    return res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to reset password" });
  }
}

function generatePasswordResetTokenFromExisting(token) {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  return { hashedToken };
}

function buildPasswordResetUrl(plainToken) {
  const configured =
    process.env.PASSWORD_RESET_URL ||
    (process.env.CLIENT_ORIGIN
      ? `${String(process.env.CLIENT_ORIGIN).replace(/\/+$/, "")}/reset-password`
      : "http://localhost:5173/reset-password");

  // Ensure we always generate a valid absolute URL.
  const url = new URL(configured);
  url.searchParams.set("token", plainToken);
  return url.toString();
}
