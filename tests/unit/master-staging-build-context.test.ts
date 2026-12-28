import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("copies the Master OS environment guard into the staging image build", () => {
  const dockerfile = readFileSync("deploy/backend-staging/Dockerfile", "utf8");
  const config = readFileSync("apps/master-os/next.config.ts", "utf8");
  expect(config).toContain("../../scripts/check-public-env.mjs");
  expect(dockerfile).toContain("COPY scripts/check-public-env.mjs scripts/check-public-env.d.mts ./scripts/");
  expect(dockerfile.indexOf("COPY scripts/check-public-env.mjs")).toBeLessThan(dockerfile.indexOf("npm run build --workspace=@gdi/master-os"));
});
