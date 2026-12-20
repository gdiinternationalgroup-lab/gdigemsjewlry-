import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

type FetchEvent = { request: { method: string; destination: string; url: string }; respondWith: ReturnType<typeof vi.fn> };
function worker() {
  const listeners = new Map<string, (event: FetchEvent) => void>();
  const self = {
    location: { origin: "https://student.example" },
    addEventListener: (type: string, listener: (event: FetchEvent) => void) => listeners.set(type, listener),
  };
  const caches = { open: vi.fn().mockResolvedValue({ match: vi.fn().mockResolvedValue(null) }) };
  runInNewContext(readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8"), { self, caches, URL, fetch: vi.fn() });
  return listeners.get("fetch")!;
}

describe("public-only service worker cache", () => {
  it("handles only exact same-origin public image GETs", () => {
    const handle = worker();
    const cases = [
      { method: "GET", destination: "image", url: "https://student.example/images/icon-192.png", expected: true },
      { method: "GET", destination: "image", url: "https://student.example/images/icon-192.png?private=1", expected: false },
      { method: "GET", destination: "image", url: "https://other.example/images/icon-192.png", expected: false },
      { method: "GET", destination: "document", url: "https://student.example/", expected: false },
      { method: "GET", destination: "", url: "https://student.example/api/student", expected: false },
      { method: "GET", destination: "image", url: "https://student.example/private/student-document.png", expected: false },
      { method: "POST", destination: "image", url: "https://student.example/images/icon-192.png", expected: false },
    ];
    for (const entry of cases) {
      const respondWith = vi.fn();
      handle({ request: entry, respondWith });
      expect(respondWith).toHaveBeenCalledTimes(entry.expected ? 1 : 0);
    }
  });
});
