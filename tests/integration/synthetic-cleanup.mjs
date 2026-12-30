// Cleanup is deliberately limited to exact identities and object keys created
// by this process. Never list, discover, or sweep old fixtures.
import assert from 'node:assert/strict';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function syntheticCleanup(service, runId) {
  assert.match(runId, uuid);
  const users = [], objects = [];
  return {
    registerUser(user, email) {
      assert.match(user.id, uuid);
      assert.match(email, new RegExp(`^gdi-test-${runId}-(admin|student|other|employee)@example\\.invalid$`));
      assert.equal(user.email, email);
      assert.equal(user.user_metadata?.gdi_test_run, runId);
      users.push({ id: user.id, email });
    },
    registerObject(bucket, path) {
      const validLibrary = bucket === 'library-content' && path === `synthetic/${runId}/resource.txt`;
      const validQr = bucket === 'student-qrs' && uuid.test(path.split('/')[0]) && path === `${path.split('/')[0]}/synthetic.txt`;
      assert.ok(validLibrary || validQr, 'Unexpected synthetic object path');
      objects.push({ bucket, path });
    },
    async run() {
      let failures = 0;
      // Uploaded fixture keys are registered only after a successful no-upsert upload.
      for (const { bucket, path } of objects) {
        try { const r = await service.storage.from(bucket).remove([path]); if (r.error) failures++; }
        catch { failures++; }
      }
      for (const { id, email } of users) {
        try {
          const current = await service.auth.admin.getUserById(id);
          if (current.error || current.data.user?.email !== email || current.data.user?.user_metadata?.gdi_test_run !== runId) { failures++; continue; }
          const deleted = await service.auth.admin.deleteUser(id);
          if (deleted.error) failures++;
        } catch { failures++; }
      }
      if (failures) throw new Error(`Synthetic cleanup failed for ${failures} exact resources`);
    },
  };
}
