#!/usr/bin/env node
import { cpSync, existsSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const academyOut = path.join(rootDir, "apps", "academy", "out");
const exportIndex = path.join(academyOut, "index.html");
const rootOut = path.join(rootDir, "out");

if (!existsSync(exportIndex) || process.env.FORCE_CF_REBUILD) {
  console.log("⚡ Building @gdi/academy static export (apps/academy/out)...");
  execSync("npm run build -w @gdi/academy", {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "production",
    },
  });
} else {
  console.log("✓ Static export already built at apps/academy/out");
}

if (existsSync(academyOut) && !existsSync(path.join(rootOut, "index.html"))) {
  rmSync(rootOut, { recursive: true, force: true });
  cpSync(academyOut, rootOut, { recursive: true });
  console.log("✓ Synced static export apps/academy/out -> ./out");
}
