import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeErrorCode, safeStatus, RecoveryOperationError } from './recovery-diagnostics.mjs';
test('only allowlisted codes and numeric HTTP statuses are exposed', () => {
  assert.equal(safeErrorCode({code:'42501'}),'42501');
  assert.equal(safeErrorCode({code:'PGRST116'}),'PGRST116');
  assert.equal(safeErrorCode({code:'P0001'}),'P0001');
  assert.equal(safeErrorCode({code:'invalid_credentials'}),'invalid_credentials');
  assert.equal(safeErrorCode({code:'secret-token-value',message:'sensitive'}),'withheld');
  assert.equal(safeErrorCode({code:'secret'}),'withheld');
  assert.equal(safeStatus({status:403}),'403');
  assert.equal(safeStatus({status:'sensitive'}),'unknown');
  const e = new RecoveryOperationError('profile.assign_admin',{code:'42501',message:'private data'});
  assert.equal(e.safeCode,'42501'); assert.ok(!JSON.stringify(e).includes('private data'));
});
