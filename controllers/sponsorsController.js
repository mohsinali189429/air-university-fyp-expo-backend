import { db } from "../config/db.js";
import { sponsorsTable } from "../models/schema.js";
import { eq } from "drizzle-orm";

export async function listSponsors(req, res) {
  try {
    const { tier } = req.query;
    let query = db.select().from(sponsorsTable);
    if (tier) query = query.where(eq(sponsorsTable.tier, tier));
    const sponsors = await query;
    res.json(sponsors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sponsors" });
  }
}

export async function getSponsor(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid sponsor ID" });

    const [sponsor] = await db.select().from(sponsorsTable)
      .where(eq(sponsorsTable.id, id));

    if (!sponsor) return res.status(404).json({ error: "Sponsor not found" });
    res.json(sponsor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sponsor" });
  }
}