import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const script = readFileSync("deliverables/gdi-retained-backup.ps1", "utf8");
describe("Windows retained-backup safety contracts", () => {
  it("pins the intended host, verify-full TLS and official CA", () => {
    expect(script).toContain("db.qxzraecsywjqefjzsmca.supabase.co");
    expect(script).toContain("['PGSSLMODE'] = 'verify-full'");
    expect(script).toContain("700723581420DD1AC98FD7E9AC529F0EF210EADCAF87FC868A3AD7D114C2F3B7");
    expect(script).toContain("'PGHOSTADDR'");
    expect(script).not.toContain("arrfwadhuzzpqveuqyvw");
  });
  it("streams encrypted backup without logging secrets or restoring to a database", () => {
    expect(script).toContain("--format=custom --no-password");
    expect(script).toContain("CopyToAsync($e.StandardInput.BaseStream)");
    expect(script).toContain("CopyToAsync([System.IO.Stream]::Null)");
    expect(script).toContain("[System.IO.FileMode]::CreateNew");
    expect(script).toContain("isolated restore, Auth/MFA recovery, Storage objects");
    expect(script).not.toMatch(/Invoke-WebRequest|Remove-Item|DROP\s+DATABASE|PGPASSWORD\s*=/i);
  });
});
