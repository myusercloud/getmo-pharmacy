/**
 * Vercel build entrypoint.
 * - Generates Prisma Client.
 * - Applies pending migrations for production deployments only (the build
 *   command is set on the staging and production projects).
 * - Runs the regular Next.js build.
 */
import { execSync } from "node:child_process";

function run(command, extraEnv = {}) {
  console.log(`\n$ ${command}`);
  execSync(command, {
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
}

run("npx prisma generate");

if (process.env.VERCEL_ENV === "production") {
  const databaseUrl =
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.warn("No DATABASE_URL configured; skipping prisma migrate deploy.");
  } else {
    run("npx prisma migrate deploy", { DATABASE_URL: databaseUrl });
  }
}

run("npm run build");
