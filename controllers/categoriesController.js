import { db } from "../config/db.js";
import { categoriesTable, projectsTable } from "../models/schema.js";
import { eq, sql } from "drizzle-orm";

export async function listCategories(req, res) {
  try {
    const categories = await db.select().from(categoriesTable);

    const counts = await db
      .select({
        category: projectsTable.category,
        count: sql`count(*)`.mapWith(Number),
      })
      .from(projectsTable)
      .groupBy(projectsTable.category);

    const countMap = Object.fromEntries(counts.map((c) => [c.category, c.count]));

    const result = categories.map((cat) => ({
      ...cat,
      projectCount: countMap[cat.name] || 0,
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
}

export async function getCategory(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid category ID" });

    const [category] = await db.select().from(categoriesTable)
      .where(eq(categoriesTable.id, id));

    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch category" });
  }
}