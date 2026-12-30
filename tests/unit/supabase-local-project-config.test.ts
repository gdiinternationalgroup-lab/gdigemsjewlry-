import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// A local stack name is not evidence of a hosted project link.
describe("local Supabase project configuration", () => {
  it("does not use a hosted project reference as its local stack identifier", () => {
    const config = readFileSync("supabase/config.toml", "utf8");
    expect(config).toMatch(/^project_id\s*=\s*"gdi-local"\s*$/m);
    expect(config).not.toMatch(/^project_id\s*=\s*"(?:arrfwadhuzzpqveuqyvw|qxzraecsywjqefjzsmca)"/m);
  });
});
