import { db } from "../config/db.js";
import { projectsTable } from "../models/schema.js";
import { eq, ilike, and, desc } from "drizzle-orm";

export async function listProjects(req, res) {
  try {
    const { search, category, department, featured, sort } = req.query;
    const conditions = [];

    // Public showcase rule: only approved projects unless admin.
    const isAdmin = req.user?.role === "admin";
    if (!isAdmin) conditions.push(eq(projectsTable.status, "approved"));

    if (search) conditions.push(ilike(projectsTable.title, `%${search}%`));
    if (category) conditions.push(eq(projectsTable.category, category));
    if (department) conditions.push(eq(projectsTable.department, department));
    if (featured === "true") conditions.push(eq(projectsTable.isFeatured, true));

    let query = db.select().from(projectsTable)
      .where(conditions.length ? and(...conditions) : undefined);

    // Voting system removed. Keep supported sorts stable.
    query = query.orderBy(desc(projectsTable.createdAt));

    const projects = await query;
    res.json(projects);
  } catch (err) {
    console.error("PROJECT FETCH ERROR:", err);
    res.status(500).json({ 
      error: "Failed to fetch projects",
      message: err.message,
      stack: process.env.NODE_ENV === "development" ? err.stack : undefined
    });
  }
}

export async function getFeaturedProjects(req, res) {
  try {
    const isAdmin = req.user?.role === "admin";
    const conditions = [eq(projectsTable.isFeatured, true)];
    if (!isAdmin) conditions.push(eq(projectsTable.status, "approved"));

    const projects = await db.select().from(projectsTable)
      .where(and(...conditions))
      .orderBy(desc(projectsTable.createdAt))
      .limit(6);
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch featured projects" });
  }
}

export async function getProject(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid project ID" });

    const isAdmin = req.user?.role === "admin";

    const [project] = await db.select().from(projectsTable)
      .where(eq(projectsTable.id, id));

    if (!project) return res.status(404).json({ error: "Project not found" });
    if (!isAdmin && project.status !== "approved") {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch project" });
  }
}

export async function createProject(req, res) {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // ── Pending submission guard ──────────────────────────────────────
    const existingPending = await db
      .select({ id: projectsTable.id })
      .from(projectsTable)
      .where(
        and(
          eq(projectsTable.submittedBy, req.user.userId),
          eq(projectsTable.status, "pending")
        )
      )
      .limit(1);

    if (existingPending.length > 0) {
      return res.status(409).json({
        error:
          "You already have a project pending approval. Please wait for admin review before submitting another project.",
      });
    }
    // ─────────────────────────────────────────────────────────────────

    const {
      title, description, category, teamName, members,
      supervisorName, department, boothNumber,
      techStack, tags, imageUrl, demoUrl, reportUrl,
    } = req.body;

    if (!title || !description || !category || !teamName || !members || !supervisorName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const now = new Date();
    const [project] = await db.insert(projectsTable).values({
      title, description, category, teamName, members,
      supervisorName, department: department || null,
      boothNumber: boothNumber || null,
      techStack: techStack || "",
      tags: tags || "",
      imageUrl: imageUrl || null,
      demoUrl: demoUrl || null,
      reportUrl: reportUrl || null,
      status: "pending",
      submittedBy: req.user.userId,
      lastUpdatedAt: now,
      updatedAt: now,
    }).returning();

    res.status(201).json({
      ...project,
      message: "Project submitted successfully and is pending admin approval.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create project" });
  }
}

export async function updateProject(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid project ID" });

    if (!req.user?.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const isAdmin = req.user?.role === "admin";
    const [existing] = await db.select().from(projectsTable).where(eq(projectsTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Project not found" });

    if (!isAdmin && existing.submittedBy !== req.user.userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const now = new Date();
    const patch = { ...req.body, updatedAt: now, lastUpdatedAt: now };

    // Resubmission behavior: if owner edits a rejected project, set back to pending.
    if (!isAdmin && existing.status === "rejected") {
      patch.status = "pending";
      patch.rejectionReason = null;
      patch.approvedBy = null;
      patch.approvedAt = null;
    }

    const [project] = await db.update(projectsTable)
      .set(patch)
      .where(eq(projectsTable.id, id))
      .returning();

    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update project" });
  }
}

export async function deleteProject(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid project ID" });

    if (!req.user?.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const isAdmin = req.user?.role === "admin";
    const [existing] = await db.select().from(projectsTable).where(eq(projectsTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Project not found" });

    if (!isAdmin && existing.submittedBy !== req.user.userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const [deleted] = await db.delete(projectsTable)
      .where(eq(projectsTable.id, id))
      .returning();

    if (!deleted) return res.status(404).json({ error: "Project not found" });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete project" });
  }
}

// Voting system removed (Module 8).