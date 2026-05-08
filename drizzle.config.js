import { config } from "dotenv";
config({ path: "./.env" });

export default {
  dialect: "postgresql",
  schema: "./models/schema.js",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
};