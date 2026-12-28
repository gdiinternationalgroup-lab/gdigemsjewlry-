import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const candidateDocker = readFileSync("deploy/docker/connected-app.Dockerfile", "utf8");
const publicDocker = readFileSync("deploy/docker/next-app.Dockerfile", "utf8");
const workflow = readFileSync(".github/workflows/connected-release-candidate.yml", "utf8");

describe("connected image candidate safety contracts", () => {
  it("requires the connected release guard and keeps risky public features disabled", () => {
    expect(candidateDocker).toContain("GDI_CONNECTED_RELEASE=true");
    expect(candidateDocker).toContain("assertConnectedReleaseEnv(process.env)");
    for (const name of ["NEXT_PUBLIC_STUDENT_SIGNUP_ENABLED", "NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION", "NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT", "NEXT_PUBLIC_ENABLE_STUDENT_QR", "NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER"]) {
      expect(candidateDocker).toContain(`${name}=false`);
    }
    expect(candidateDocker).toContain("COPY scripts/check-public-env.mjs scripts/check-public-env.d.mts ./scripts/");
    expect(candidateDocker).toContain("apps/academy:@gdi/academy|apps/master-os:@gdi/master-os|apps/student-app:@gdi/student-app");
  });
  it("keeps the existing public-only image path disconnected", () => {
    expect(publicDocker).toContain('test "${GDI_PUBLIC_SITE_ONLY}" = "true"');
    expect(publicDocker).toContain("COPY scripts/check-public-env.mjs scripts/check-public-env.d.mts ./scripts/");
  });
  it("requires protected approval and does not invoke a host deploy", () => {
    expect(workflow).toContain("environment: gdi-connected-candidate");
    expect(workflow).toContain("GDI_CONNECTED_CANDIDATE_APPROVED");
    expect(workflow).toContain("assertConnectedReleaseEnv(process.env)");
    expect(workflow).toContain("NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF");
    expect(workflow).toContain("name: Upload versioned candidate for controlled review");
    expect(workflow).not.toMatch(/ssh\s|deploy\/scripts\/update\.sh|docker\s+compose/);
  });
});
