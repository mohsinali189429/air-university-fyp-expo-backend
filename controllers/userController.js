import { desc, eq } from "drizzle-orm";
import { db } from "../config/db.js";
import { projectsTable, usersTable } from "../models/schema.js";

export async function getMe(req, res) {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const [user] = await db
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
        rejectionReason: usersTable.rejectionReason,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json(user);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch profile" });
  }
}

export async function getMyProjects(req, res) {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const projects = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.submittedBy, userId))
      .orderBy(desc(projectsTable.lastUpdatedAt));

    return res.json(projects);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch user projects" });
  }
}

