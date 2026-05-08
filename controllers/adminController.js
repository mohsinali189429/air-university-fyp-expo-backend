import { desc, eq, sql, and } from "drizzle-orm";
import { db } from "../config/db.js";
import {
  categoriesTable,
  contactTable,
  judgesTable,
  projectsTable,
  sponsorsTable,
  usersTable,
} from "../models/schema.js";
import {
  sendRegistrationApprovedEmail,
  sendRegistrationRejectedEmail,
} from "../services/emailService.js";

export async function getAdminUsers(req, res) {
  try {
    const users = await db
      .select({
        id: usersTable.id,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        email: usersTable.email,
        registrationId: usersTable.registrationId,
        department: usersTable.department,
        semester: usersTable.semester,
        role: usersTable.role,
        isVerified: usersTable.isVerified,
        isApproved: usersTable.isApproved,
        approvalStatus: usersTable.approvalStatus,
        rejectionReason: usersTable.rejectionReason,
        approvedBy: usersTable.approvedBy,
        approvedAt: usersTable.approvedAt,
        lastLoginAt: usersTable.lastLoginAt,
        createdAt: usersTable.createdAt,
        updatedAt: usersTable.updatedAt,
      })
      .from(usersTable)
      .orderBy(desc(usersTable.createdAt));

    return res.json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch users" });
  }
}

export async function getAdminStats(req, res) {
  try {
    const [projectStats] = await db
      .select({
        totalProjects: sql`count(*)`.mapWith(Number),
        featuredProjects: sql`count(*) filter (where ${projectsTable.isFeatured} = true)`.mapWith(
          Number
        ),
      })
      .from(projectsTable);

    const [userStats] = await db
      .select({
        totalUsers: sql`count(*)`.mapWith(Number),
        verifiedUsers: sql`count(*) filter (where ${usersTable.isVerified} = true)`.mapWith(
          Number
        ),
        adminUsers: sql`count(*) filter (where ${usersTable.role} = 'admin')`.mapWith(Number),
      })
      .from(usersTable);

    const [{ totalCategories }] = await db
      .select({ totalCategories: sql`count(*)`.mapWith(Number) })
      .from(categoriesTable);
    const [{ totalJudges }] = await db
      .select({ totalJudges: sql`count(*)`.mapWith(Number) })
      .from(judgesTable);
    const [{ totalSponsors }] = await db
      .select({ totalSponsors: sql`count(*)`.mapWith(Number) })
      .from(sponsorsTable);
    const [{ totalContacts }] = await db
      .select({ totalContacts: sql`count(*)`.mapWith(Number) })
      .from(contactTable);

    const recentProjects = await db
      .select({
        id: projectsTable.id,
        title: projectsTable.title,
        teamName: projectsTable.teamName,
        createdAt: projectsTable.createdAt,
      })
      .from(projectsTable)
      .orderBy(desc(projectsTable.createdAt))
      .limit(5);

    const recentUsers = await db
      .select({
        id: usersTable.id,
        email: usersTable.email,
        role: usersTable.role,
        isVerified: usersTable.isVerified,
        createdAt: usersTable.createdAt,
        lastLoginAt: usersTable.lastLoginAt,
      })
      .from(usersTable)
      .orderBy(desc(usersTable.createdAt))
      .limit(5);

    return res.json({
      totals: {
        totalProjects: projectStats?.totalProjects || 0,
        featuredProjects: projectStats?.featuredProjects || 0,
        totalUsers: userStats?.totalUsers || 0,
        verifiedUsers: userStats?.verifiedUsers || 0,
        adminUsers: userStats?.adminUsers || 0,
        totalCategories: totalCategories || 0,
        totalJudges: totalJudges || 0,
        totalSponsors: totalSponsors || 0,
        totalContacts: totalContacts || 0,
      },
      activity: {
        recentProjects,
        recentUsers,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch admin stats" });
  }
}

export async function getPendingUsers(req, res) {
  try {
    const users = await db
      .select({
        id: usersTable.id,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        email: usersTable.email,
        registrationId: usersTable.registrationId,
        department: usersTable.department,
        semester: usersTable.semester,
        role: usersTable.role,
        isVerified: usersTable.isVerified,
        approvalStatus: usersTable.approvalStatus,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .where(eq(usersTable.approvalStatus, "pending"))
      .orderBy(desc(usersTable.createdAt));

    return res.json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch pending users" });
  }
}

export async function approveUser(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid user ID" });

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (!user.isVerified) {
      return res.status(400).json({ error: "User email is not verified yet" });
    }

    const [updated] = await db
      .update(usersTable)
      .set({
        isApproved: true,
        approvalStatus: "approved",
        rejectionReason: null,
        approvedBy: req.user?.userId || null,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, id))
      .returning();

    try {
      await sendRegistrationApprovedEmail({
        toEmail: updated.email,
        firstName: updated.firstName,
      });
    } catch (emailErr) {
      console.error("Approval email failed:", emailErr);
    }

    return res.json({
      message: "User approved successfully",
      user: {
        id: updated.id,
        email: updated.email,
        approvalStatus: updated.approvalStatus,
        isApproved: updated.isApproved,
        approvedAt: updated.approvedAt,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to approve user" });
  }
}

export async function rejectUser(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid user ID" });

    const { rejectionReason } = req.body;
    if (!rejectionReason || String(rejectionReason).trim().length < 3) {
      return res.status(400).json({ error: "rejectionReason is required" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });

    const [updated] = await db
      .update(usersTable)
      .set({
        isApproved: false,
        approvalStatus: "rejected",
        rejectionReason: String(rejectionReason).trim(),
        approvedBy: null,
        approvedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, id))
      .returning();

    try {
      await sendRegistrationRejectedEmail({
        toEmail: updated.email,
        firstName: updated.firstName,
        rejectionReason: updated.rejectionReason || "No reason provided.",
      });
    } catch (emailErr) {
      console.error("Rejection email failed:", emailErr);
    }

    return res.json({
      message: "User rejected successfully",
      user: {
        id: updated.id,
        email: updated.email,
        approvalStatus: updated.approvalStatus,
        isApproved: updated.isApproved,
        rejectionReason: updated.rejectionReason,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to reject user" });
  }
}
