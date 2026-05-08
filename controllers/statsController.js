import { db } from "../config/db.js";
import { projectsTable, categoriesTable, judgesTable } from "../models/schema.js";
import { sql } from "drizzle-orm";

export async function getStats(req, res) {
  try {
    const [projectStats] = await db.select({
      totalProjects: sql`count(*)`.mapWith(Number),
      totalFeatured: sql`count(*) filter (where ${projectsTable.isFeatured} = true)`.mapWith(Number),
    }).from(projectsTable);

    const [{ totalCategories }] = await db.select({
      totalCategories: sql`count(*)`.mapWith(Number),
    }).from(categoriesTable);

    const [{ totalJudges }] = await db.select({
      totalJudges: sql`count(*)`.mapWith(Number),
    }).from(judgesTable);

    const teams = await db
      .selectDistinct({ teamName: projectsTable.teamName })
      .from(projectsTable);

    res.json({
      totalProjects: projectStats.totalProjects || 0,
      totalFeatured: projectStats.totalFeatured || 0,
      totalCategories: totalCategories || 0,
      totalJudges: totalJudges || 0,
      totalTeams: teams.length || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
}