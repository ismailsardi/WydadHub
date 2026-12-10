import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // Not required for `prisma generate`; only migrate/seed need a live database.
    url: process.env.DATABASE_URL ?? "postgresql://localhost:5432/wydadhub",
  },
});
