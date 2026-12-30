import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(".github/workflows/core-staging-artifact.yml", "utf8");
const source = "fce8dfeede6796412431053ba093293af0e1ff56";

describe("Master OS staging artifact", () => {
  it("pins checkout, validation and release to the verified isolated-CI source", () => {
    expect(workflow).toContain(`ref: ${source}`);
    expect(workflow).toContain(`source_sha=${source}`);
    expect(workflow).toContain(`--target ${source}`);
    expect(workflow).toContain('tag="gdi-staging-fce8dfe-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}"');
    expect(workflow).not.toContain("d5a81c4d29e505d9b4263f9e6dccb9bc769b6d67");
  });
  it("retains owner approval, environment, checksum, provenance and immutability gates", () => {
    for (const control of ["GDI_STAGING_ARTIFACT_APPROVED_SHA", "GDI_STAGING_IMMUTABLES_CONFIRMED", "environment: gdi-synthetic-staging", "test \"$(git rev-parse HEAD)\" = \"$source_sha\"", "sha256sum --check SHA256SUMS", "gh attestation verify", "--jq .immutable"]) {
      expect(workflow).toContain(control);
    }
  });
});
