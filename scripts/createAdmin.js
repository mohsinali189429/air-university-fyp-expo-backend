import "dotenv/config";
import bcrypt from "bcrypt";
import { db } from "../config/db.js";
import { usersTable } from "../models/schema.js";

async function createAdmin() {
  const passwordHash = await bcrypt.hash("verypersonal123", 10);

  const [admin] = await db
    .insert(usersTable)
    .values({
      firstName: "Mohsin",
      lastName: "Ali",
      email: "245197@aack.au.edu.pk",
      password: passwordHash,
      registrationId: "245197",
      department: "Computer Science",
      semester: 4,
      role: "admin",
      isVerified: true,
      isApproved: true,
      approvalStatus: "approved",
    })
    .returning();

  console.log("Admin created successfully:");
  console.log(`  Name: ${admin.firstName} ${admin.lastName}`);
  console.log(`  Email: ${admin.email}`);
  console.log(`  Role: ${admin.role}`);
  console.log(`  Approval Status: ${admin.approvalStatus}`);

  process.exit(0);
}

createAdmin().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});