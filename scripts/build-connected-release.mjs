// Designated connected-release entry point for the website, Master OS and app.
// This does not deploy anything or attest which project is currently running.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { assertConnectedReleaseEnv } from "./check-public-env.mjs";

const env = { ...process.env, GDI_CONNECTED_RELEASE: "true" };
try { assertConnectedReleaseEnv(env); }
catch (error) { console.error(error instanceof Error ? error.message : "Invalid connected release configuration."); process.exit(1); }
const require = createRequire(import.meta.url);
const turbo = require.resolve("turbo/bin/turbo");
const result = spawnSync(process.execPath, [turbo, "run", "build", "--filter=@gdi/academy", "--filter=@gdi/master-os", "--filter=@gdi/student-app"], { stdio: "inherit", env });
if (result.error) { console.error("Connected release build could not start."); process.exit(1); }
process.exit(result.status ?? 1);
