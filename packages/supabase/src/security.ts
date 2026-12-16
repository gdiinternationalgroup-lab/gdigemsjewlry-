const QR_TOKEN_PATTERN = /^[a-f0-9]{64}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export function parseAttendanceQrToken(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 96) return null;
  const match = /^gdi:\/\/attendance\/([a-f0-9]{64})$/.exec(value.trim());
  return match?.[1] ?? null;
}

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function isValidEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    EMAIL_PATTERN.test(value) &&
    !/[\r\n\u0000-\u001f]/.test(value)
  );
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return character;
    }
  });
}

export function safeLocalRedirect(value: string | null, fallback = "/student"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}

export function getSafeHttpsUrl(value: string | null | undefined): string | null {
  if (!value || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function getLibraryStoragePath(value: string | null | undefined): string | null {
  if (!value || value.length > 2048) return null;
  const marker = "/storage/v1/object/public/library-content/";
  const signedMarker = "/storage/v1/object/sign/library-content/";
  let candidate = value;
  const markerIndex = value.indexOf(marker);
  const signedIndex = value.indexOf(signedMarker);
  if (markerIndex >= 0) candidate = value.slice(markerIndex + marker.length);
  else if (signedIndex >= 0) candidate = value.slice(signedIndex + signedMarker.length).split("?")[0];
  else if (/^https?:\/\//i.test(value)) return null;

  const path = candidate.replace(/^\/+/, "");
  if (!path || path.split("/").some((part) => !part || part === "." || part === "..")) return null;
  if (/[\\\u0000-\u001f]/.test(path)) return null;
  return path;
}
