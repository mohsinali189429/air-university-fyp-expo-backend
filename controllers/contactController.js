import { db } from "../config/db.js";
import { contactTable } from "../models/schema.js";

export async function submitContact(req, res) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Missing required fields: name, email, message" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email address" });
    }

    const [record] = await db.insert(contactTable)
      .values({ name, email, subject: subject || null, message })
      .returning();

    res.status(201).json({
      success: true,
      message: "Your message has been received. We will get back to you shortly.",
      id: record.id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit contact form" });
  }
}

export async function listMessages(req, res) {
  try {
    const messages = await db.select().from(contactTable);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
}