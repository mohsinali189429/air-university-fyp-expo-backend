import { db } from "../config/db.js";
import { judgesTable } from "../models/schema.js";
import { eq } from "drizzle-orm";

export async function listJudges(req, res) {
  try {
    const judges = await db.select().from(judgesTable);
    res.json(judges);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch judges" });
  }
}

export async function getJudge(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid judge ID" });

    const [judge] = await db.select().from(judgesTable)
      .where(eq(judgesTable.id, id));

    if (!judge) return res.status(404).json({ error: "Judge not found" });
    res.json(judge);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch judge" });
  }
}