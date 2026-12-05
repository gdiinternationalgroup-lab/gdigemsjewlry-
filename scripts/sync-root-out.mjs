#!/usr/bin/env node
import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const academyOut = path.join(rootDir, "apps", "academy", "out");
const rootOut = path.join(rootDir, "out");

if (existsSync(academyOut)) {
  rmSync(rootOut, { recursive: true, force: true });
  cpSync(academyOut, rootOut, { recursive: true });
  console.log("✓ Synced static export apps/academy/out -> ./out");
}
