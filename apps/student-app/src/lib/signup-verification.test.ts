import { describe, expect, it } from "vitest";
import { signupVerificationRequest } from "./signup-verification";

describe("signup email verification request", () => {
  it("uses signup verification with the submitted email and trimmed token", () => {
    expect(signupVerificationRequest(" learner@example.invalid ", " 012345 ")).toEqual({ email: "learner@example.invalid", token: "012345", type: "signup" });
  });
  it("rejects missing and excessively long inputs without storing or returning them", () => {
    expect(signupVerificationRequest("", "123456")).toBeNull();
    expect(signupVerificationRequest("learner@example.invalid", " ")).toBeNull();
    expect(signupVerificationRequest("learner@example.invalid", "x".repeat(129))).toBeNull();
  });
});
