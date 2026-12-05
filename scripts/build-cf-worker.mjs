import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const academyDir = path.join(repoRoot, "apps", "academy");
const workerOut = path.join(academyDir, ".open-next", "worker.js");

if (existsSync(workerOut) && process.env.FORCE_CF_REBUILD !== "1") {
  console.log("✓ OpenNext Cloudflare Worker bundle already built at apps/academy/.open-next/worker.js");
  process.exit(0);
}

console.log("⚡ Building @gdi/academy OpenNext Cloudflare Worker bundle...");
execSync("npx opennextjs-cloudflare build", {
  cwd: academyDir,
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: "1",
  },
});
