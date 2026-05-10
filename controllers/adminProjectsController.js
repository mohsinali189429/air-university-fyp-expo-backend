import { and, eq, gt } from "drizzle-orm";
import { db } from "../config/db.js";
import { projectsTable, usersTable } from "../models/schema.js";
import { sendProjectApprovedEmail, sendProjectRejectedEmail } from "../services/emailService.js";

export async function getPendingProjects(req, res) {
  try {
    const projects = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.status, "pending"));

    return res.json(projects);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch pending projects" });
  }
}

export async function approveProject(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid project ID" });

    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id)).limit(1);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const now = new Date();
    const [updated] = await db
      .update(projectsTable)
      .set({
        status: "approved",
        approvedBy: req.user?.userId || null,
        approvedAt: now,
        rejectionReason: null,
        lastUpdatedAt: now,
        updatedAt: now,
      })
      .where(eq(projectsTable.id, id))
      .returning();

    // Best-effort email to submitter
    try {
      if (updated.submittedBy) {
        const [submitter] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, updated.submittedBy))
          .limit(1);
        if (submitter) {
          await sendProjectApprovedEmail({
            toEmail: submitter.email,
            firstName: submitter.firstName,
            projectTitle: updated.title,
          });
        }
      }
    } catch (emailErr) {
      console.error("Project approval email failed:", emailErr);
    }

    return res.json({ message: "Project approved", project: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to approve project" });
  }
}

export async function rejectProject(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid project ID" });

    const { rejectionReason } = req.body;
    if (!rejectionReason || String(rejectionReason).trim().length < 3) {
      return res.status(400).json({ error: "rejectionReason is required" });
    }

    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id)).limit(1);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const now = new Date();
    const [updated] = await db
      .update(projectsTable)
      .set({
        status: "rejected",
        rejectionReason: String(rejectionReason).trim(),
        approvedBy: null,
        approvedAt: null,
        lastUpdatedAt: now,
        updatedAt: now,
      })
      .where(eq(projectsTable.id, id))
      .returning();

    // Best-effort email to submitter
    try {
      if (updated.submittedBy) {
        const [submitter] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, updated.submittedBy))
          .limit(1);
        if (submitter) {
          await sendProjectRejectedEmail({
            toEmail: submitter.email,
            firstName: submitter.firstName,
            projectTitle: updated.title,
            rejectionReason: updated.rejectionReason || "No reason provided.",
          });
        }
      }
    } catch (emailErr) {
      console.error("Project rejection email failed:", emailErr);
    }

    return res.json({ message: "Project rejected", project: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to reject project" });
  }
}

export async function toggleFeatured(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid project ID" });

    const [project] = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.id, id))
      .limit(1);

    if (!project) return res.status(404).json({ error: "Project not found" });

    if (project.status !== "approved") {
      return res.status(400).json({
        error: "Only approved projects can be featured.",
      });
    }

    const [updated] = await db
      .update(projectsTable)
      .set({
        isFeatured: !project.isFeatured,
        updatedAt: new Date(),
      })
      .where(eq(projectsTable.id, id))
      .returning();

    return res.json({
      message: updated.isFeatured
        ? "Project marked as featured."
        : "Project removed from featured.",
      project: updated,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to toggle featured status" });
  }
}

