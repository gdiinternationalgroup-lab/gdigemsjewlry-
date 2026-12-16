import { describe, expect, it } from "vitest";
import {
  escapeHtml,
  getLibraryStoragePath,
  getSafeHttpsUrl,
  isValidEmail,
  isValidUuid,
  parseAttendanceQrToken,
  safeLocalRedirect,
} from "./security";

const token = "a".repeat(64);

describe("security input helpers", () => {
  it("accepts only opaque attendance QR payloads", () => {
    expect(parseAttendanceQrToken(`gdi://attendance/${token}`)).toBe(token);
    expect(parseAttendanceQrToken("gdi://attendance/GDI-2026-1001")).toBeNull();
    expect(parseAttendanceQrToken(`gdi://attendance/${token.toUpperCase()}`)).toBeNull();
    expect(parseAttendanceQrToken(`gdi://attendance/${token}&student_id_number=1`)).toBeNull();
    expect(parseAttendanceQrToken("x".repeat(2048))).toBeNull();
  });

  it("validates UUID and recipient shapes", () => {
    expect(isValidUuid("6f7b8c92-6fcf-4a53-a0d9-b7897e2c3a11")).toBe(true);
    expect(isValidUuid("not-a-uuid")).toBe(false);
    expect(isValidEmail("student@example.com")).toBe(true);
    expect(isValidEmail("x@example.com\r\nBcc:other@example.com")).toBe(false);
  });

  it("escapes HTML metacharacters", () => {
    expect(escapeHtml(`<img src=x onerror='alert(1)'>&`)).toBe(
      "&lt;img src=x onerror=&#39;alert(1)&#39;&gt;&amp;",
    );
  });

  it("rejects external and protocol-relative redirect targets", () => {
    expect(safeLocalRedirect("/student?tab=qr")).toBe("/student?tab=qr");
    expect(safeLocalRedirect("//attacker.example")).toBe("/student");
    expect(safeLocalRedirect("https://attacker.example")).toBe("/student");
    expect(safeLocalRedirect("/\\\\attacker.example")).toBe("/student");
  });

  it("allows only HTTPS external media links", () => {
    expect(getSafeHttpsUrl("https://video.example/watch/abc")).toBe("https://video.example/watch/abc");
    expect(getSafeHttpsUrl("javascript:alert(1)")).toBeNull();
    expect(getSafeHttpsUrl("not a URL")).toBeNull();
  });

  it("extracts only safe library bucket paths", () => {
    expect(getLibraryStoragePath("guides/gemology.pdf")).toBe("guides/gemology.pdf");
    expect(getLibraryStoragePath("https://project.supabase.co/storage/v1/object/public/library-content/guides/gemology.pdf")).toBe("guides/gemology.pdf");
    expect(getLibraryStoragePath("../../private.txt")).toBeNull();
    expect(getLibraryStoragePath("https://attacker.example/file.pdf")).toBeNull();
  });
});
