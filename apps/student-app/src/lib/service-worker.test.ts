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
  it("pre-caches only the public image allowlist and preserves unrelated caches", async () => {
    const listeners = new Map<string, (event: { waitUntil: (promise: Promise<unknown>) => void }) => void>();
    const addAll = vi.fn().mockResolvedValue(undefined);
    const remove = vi.fn().mockResolvedValue(true);
    const skipWaiting = vi.fn().mockResolvedValue(undefined);
    const claim = vi.fn().mockResolvedValue(undefined);
    const caches = {
      open: vi.fn().mockResolvedValue({ addAll }),
      keys: vi.fn().mockResolvedValue(["gdi-student-public-v1", "gdi-student-public-old", "another-app-cache"]),
      delete: remove,
    };
    const self = { addEventListener: (type: string, callback: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => listeners.set(type, callback), skipWaiting, clients: { claim } };
    runInNewContext(readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8"), { self, caches, URL });
    let pending: Promise<unknown> = Promise.resolve();
    listeners.get("install")!({ waitUntil: (promise) => { pending = promise; } });
    await pending;
    expect(caches.open).toHaveBeenCalledWith("gdi-student-public-v1");
    expect([...addAll.mock.calls[0][0]]).toEqual(["/images/icon-192.png", "/images/icon-512.png", "/images/gem-ruby.webp"]);
    expect(skipWaiting).toHaveBeenCalledOnce();
    listeners.get("activate")!({ waitUntil: (promise) => { pending = promise; } });
    await pending;
    expect(remove).toHaveBeenCalledExactlyOnceWith("gdi-student-public-old");
    expect(claim).toHaveBeenCalledOnce();
  });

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
