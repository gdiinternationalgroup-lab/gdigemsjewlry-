#!/usr/bin/env node
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exportIndex = path.join(rootDir, "apps", "academy", "out", "index.html");

if (existsSync(exportIndex) && !process.env.FORCE_CF_REBUILD) {
  console.log("✓ Static export already built at apps/academy/out");
  process.exit(0);
}

console.log("⚡ Building @gdi/academy static export (apps/academy/out)...");
execSync("npm run build -w @gdi/academy", {
  cwd: rootDir,
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "production",
  },
});
