import { test } from 'node:test';
import assert from 'node:assert/strict';
import { syntheticCleanup } from './synthetic-cleanup.mjs';
const run='12345678-1234-4abc-8abc-123456789abc', id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
function fake(user) {
  const calls=[];
  const service={auth:{admin:{getUserById:async x=>({data:{user:x===id?user:null}}),deleteUser:async x=>(calls.push(['user',x]),{})}},storage:{from:b=>({remove:async paths=>(calls.push([b,paths]),{})})}};
  return {service,calls};
}
test('deletes only exact registered fixture after ownership check',async()=>{
  const email=`gdi-test-${run}-student@example.invalid`;
  const user={id,email,user_metadata:{gdi_test_run:run}};
  const {service,calls}=fake(user); const clean=syntheticCleanup(service,run);
  clean.registerUser(user,email); clean.registerObject('library-content',`synthetic/${run}/resource.txt`);
  await clean.run(); assert.deepEqual(calls,[['library-content',[`synthetic/${run}/resource.txt`]],['user',id]]);
});
test('refuses unexpected identities and paths',()=>{
  const {service}=fake(null); const clean=syntheticCleanup(service,run);
  assert.throws(()=>clean.registerUser({id,email:'person@example.com',user_metadata:{gdi_test_run:run}},'person@example.com'));
  assert.throws(()=>clean.registerObject('library-content','somebody/else.txt'));
  assert.throws(()=>clean.registerObject('unexpected',`${id}/synthetic.txt`));
});
test('does not delete a user if ownership metadata changed',async()=>{
  const email=`gdi-test-${run}-student@example.invalid`, user={id,email,user_metadata:{gdi_test_run:run}};
  const {service,calls}=fake({...user,user_metadata:{gdi_test_run:'other'}}); const clean=syntheticCleanup(service,run);
  clean.registerUser(user,email); await assert.rejects(clean.run()); assert.deepEqual(calls,[]);
});
