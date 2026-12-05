#!/usr/bin/env node
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootIndex = path.join(rootDir, "out", "index.html");

if (existsSync(rootIndex) && !process.env.FORCE_CF_REBUILD) {
  console.log("✓ Static export already built at ./out");
  process.exit(0);
}

console.log("⚡ Building GDI Next.js static export (./out)...");
execSync("npm run build", {
  cwd: rootDir,
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "production",
  },
});
