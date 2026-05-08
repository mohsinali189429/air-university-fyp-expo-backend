import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const sponsorTierEnum = pgEnum("sponsor_tier", [
  "Platinum",
  "Gold",
  "Silver",
  "Bronze",
]);

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const projectStatusEnum = pgEnum("project_status", [
  "pending",
  "approved",
  "rejected",
]);

export const approvalStatusEnum = pgEnum("approval_status", [
  "pending",
  "approved",
  "rejected",
]);

// ─── Categories ───────────────────────────────────────────────────────────────

export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  icon: text("icon").default("folder"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── Projects ─────────────────────────────────────────────────────────────────

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  teamName: text("team_name").notNull(),
  members: text("members").notNull(),
  supervisorName: text("supervisor_name").notNull(),
  department: text("department"),
  boothNumber: text("booth_number"),
  techStack: text("tech_stack").notNull().default(""),
  tags: text("tags").notNull().default(""),
  imageUrl: text("image_url"),
  demoUrl: text("demo_url"),
  reportUrl: text("report_url"),
  isFeatured: boolean("is_featured").notNull().default(false),
  award: text("award"),
  status: projectStatusEnum("status").notNull().default("pending"),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  rejectionReason: text("rejection_reason"),
  submittedBy: integer("submitted_by"),
  lastUpdatedAt: timestamp("last_updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── Judges ───────────────────────────────────────────────────────────────────

export const judgesTable = pgTable("judges", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  organization: text("organization").notNull(),
  bio: text("bio"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── Sponsors ─────────────────────────────────────────────────────────────────

export const sponsorsTable = pgTable("sponsors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  tier: sponsorTierEnum("tier").notNull(),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── Contact Messages ─────────────────────────────────────────────────────────

export const contactTable = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── Users (Auth) ─────────────────────────────────────────────────────────────

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  registrationId: text("registration_id").notNull().unique(),
  department: text("department").notNull(),
  semester: integer("semester").notNull(),
  role: userRoleEnum("role").notNull().default("user"),

  isVerified: boolean("is_verified").notNull().default(false),
  verificationOtp: text("verification_otp"),
  verificationOtpExpiresAt: timestamp("verification_otp_expires_at", {
    withTimezone: true,
  }),

  isApproved: boolean("is_approved").notNull().default(false),
  approvalStatus: approvalStatusEnum("approval_status")
    .notNull()
    .default("pending"),
  rejectionReason: text("rejection_reason"),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),

  resetPasswordToken: text("reset_password_token"),
  resetPasswordExpiresAt: timestamp("reset_password_expires_at", {
    withTimezone: true,
  }),

  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});