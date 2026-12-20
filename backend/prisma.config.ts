import "dotenv/config";
import { defineConfig } from "prisma/config";
import { databaseEnvironment } from "./config/database.mjs";

const database = databaseEnvironment();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Prisma CLI migrations always use the direct (non-pooled) Neon connection.
    url: database.directUrl,
  },
});
