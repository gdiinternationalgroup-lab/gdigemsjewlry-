// Disposable local Supabase ONLY. Never accept a remote URL or repo credentials.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
const url = process.env.API_URL;
const anon = process.env.ANON_KEY;
const serviceKey = process.env.SERVICE_ROLE_KEY;
const parsed = new URL(url || 'http://invalid');
assert.equal(parsed.protocol, 'http:');
assert.ok(['localhost', '127.0.0.1'].includes(parsed.hostname), 'Only disposable local Supabase is allowed');
assert.equal(parsed.port, '54321');
assert.ok(anon && serviceKey, 'Local keys required');
const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const service = createClient(url, serviceKey, opts);
const admin = createClient(url, anon, opts);
const student = createClient(url, anon, opts);
const other = createClient(url, anon, opts);
const anonymous = createClient(url, anon, opts);
function ok(result, label) { if (result.error) throw new Error(`${label}: ${result.error.code || result.error.status || 'failed'}`); return result.data; }
function totp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const c of secret.replace(/=+$/, '').toUpperCase()) { const i = alphabet.indexOf(c); assert.ok(i >= 0); bits += i.toString(2).padStart(5, '0'); }
  const key = Buffer.from((bits.match(/.{8}/g) || []).map(b => parseInt(b, 2)));
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const hash = createHmac('sha1', key).update(counter).digest(); const offset = hash[hash.length - 1] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
let stage = 'initialization';
try {
  const password = `Synthetic-${crypto.randomUUID()}-A1!`;
  const users = [];
  stage = 'create users';
  for (const name of ['admin', 'student', 'other']) {
    const email = `${name}-${crypto.randomUUID()}@example.invalid`;
    const user = ok(await service.auth.admin.createUser({ email, password, email_confirm: true }), 'create synthetic user').user;
    users.push({ user, email });
  }
  stage = 'assign admin';
  ok(await service.from('profiles').update({role:'admin'}).eq('id', users[0].user.id), 'assign synthetic admin');
  stage = 'sign in';
  for (const [client, user] of [[admin,users[0]],[student,users[1]],[other,users[2]]]) ok(await client.auth.signInWithPassword({email:user.email,password}), 'password sign in');
  stage = 'aal1 test';
  const courseData = {title:'Synthetic integration course',category:'online',format:'test'};
  assert.ok((await admin.from('courses').insert(courseData)).error, 'AAL1 staff write denied');
  stage = 'enroll MFA';
  const factor = ok(await admin.auth.mfa.enroll({factorType:'totp'}), 'MFA enroll');
  stage = 'challenge MFA';
  const challenge = ok(await admin.auth.mfa.challenge({factorId:factor.id}), 'MFA challenge');
  stage = 'verify MFA';
  ok(await admin.auth.mfa.verify({factorId:factor.id,challengeId:challenge.id,code:totp(factor.totp.secret)}), 'MFA verify');
  stage = 'assurance';
  assert.equal(ok(await admin.auth.mfa.getAuthenticatorAssuranceLevel(), 'assurance').currentLevel, 'aal2');
  stage = 'create course';
  const course = ok(await admin.from('courses').insert(courseData).select('id').single(), 'AAL2 course create');
  stage = 'disabled direct APIs';
  assert.ok((await admin.from('online_classes').select('id')).error, 'online classes denied');
  assert.ok((await admin.from('attendance').insert({student_id:users[1].user.id})).error, 'attendance write denied');
  assert.ok((await student.from('attendance').select('id')).error, 'attendance read denied');
  for (const table of ['jobs', 'feedback_posts']) {
    for (const [label, principal] of [['anonymous', anonymous], ['student', student], ['verified admin', admin]]) {
      assert.ok((await principal.from(table).select('id')).error, `${label} ${table} direct read denied`);
      assert.ok((await principal.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000')).error, `${label} ${table} direct delete denied`);
    }
  }
  stage = 'disabled profile lifecycle and Service Hub direct APIs';
  for (const [label, principal] of [['anonymous', anonymous], ['student', student], ['verified admin', admin]]) {
    for (const [operation, result] of [
      ['profile insert', await principal.from('profiles').insert({id: users[2].user.id, role:'admin'})],
      ['profile delete', await principal.from('profiles').delete().eq('id', users[2].user.id)],
    ]) assert.equal(result.error?.code, '42501', `${label} ${operation} denied by privilege`);
    for (const table of ['service_requests', 'events', 'event_bookings']) {
      const read = await principal.from(table).select('id');
      const remove = await principal.from(table).delete().neq('id','00000000-0000-0000-0000-000000000000');
      assert.equal(read.error?.code, '42501', `${label} ${table} direct read denied by privilege`);
      assert.equal(remove.error?.code, '42501', `${label} ${table} direct delete denied by privilege`);
    }
  }
  assert.equal(ok(await service.from('profiles').select('role').eq('id',users[2].user.id).single(), 'profile unchanged').role, 'student');
  stage = 'read own student';
  const studentRow = ok(await student.from('students').select('id').eq('profile_id', users[1].user.id).single(), 'own student');
  stage = 'deny direct enrollment';
  assert.ok((await student.from('enrollments').insert({student_id:studentRow.id,course_id:course.id,status:'active'})).error, 'direct enrollment denied');
  stage = 'request enrollment';
  ok(await student.rpc('enroll_current_student',{p_course_id:course.id}), 'request enrollment');
  stage = 'read pending';
  assert.equal(ok(await student.from('enrollments').select('status').single(), 'own enrollment').status,'pending');
  stage = 'staff enrollment safe default';
  const secondCourse=ok(await admin.from('courses').insert({title:'Synthetic safe-default course',category:'online',format:'test'}).select('id').single(),'create second course');
  const defaultEnrollment=ok(await admin.from('enrollments').insert({student_id:studentRow.id,course_id:secondCourse.id}).select('status').single(),'staff enrollment');
  assert.equal(defaultEnrollment.status,'pending');
  stage = 'activate enrollment';
  const updated = ok(await admin.from('enrollments').update({status:'active'}).eq('student_id',studentRow.id).eq('course_id',course.id).select('status'), 'activate synthetic enrollment');
  if (updated.length !== 1 || updated[0].status !== 'active') throw new Error(`admin activation rows=${updated.length}`);
  stage = 'verify active enrollment';
  const active = ok(await student.from('enrollments').select('status').eq('course_id',course.id).single(), 'read active enrollment');
  if (active.status !== 'active') throw new Error(`student enrollment status=${active.status}`);
  stage = 'approve synthetic student';
  const approved = ok(await admin.from('students').update({status:'active'}).eq('id',studentRow.id).select('status'), 'approve student');
  if (approved.length !== 1 || approved[0].status !== 'active') throw new Error(`student approval rows=${approved.length}`);
  stage = 'deny escalation';
  assert.ok((await student.from('profiles').update({role:'admin'}).eq('id',users[1].user.id)).error, 'self escalation denied');
  stage = 'QR upload';
  const path = `${studentRow.id}/synthetic.txt`;
  assert.ok((await admin.storage.from('student-qrs').upload(path, new Blob(['synthetic']), {contentType:'text/plain'})).error, 'admin QR upload denied');
  ok(await service.storage.from('student-qrs').upload(path, new Blob(['synthetic']), {contentType:'text/plain'}), 'service QR fixture');
  stage = 'own QR';
  assert.ok((await student.storage.from('student-qrs').download(path)).error, 'student QR denied');
  stage = 'other QR';
  assert.ok((await other.storage.from('student-qrs').download(path)).error, 'other student QR denied');
  stage = 'anonymous QR';
  assert.ok((await anonymous.storage.from('student-qrs').download(path)).error, 'anonymous QR denied');
  stage = 'library URL compatibility and authorization';
  const libraryPath = 'synthetic/resource.txt';
  assert.ok((await admin.storage.from('library-content').upload(libraryPath, new Blob(['synthetic library']), {contentType:'text/plain'})).error, 'direct staff library upload disabled');
  ok(await service.storage.from('library-content').upload(libraryPath, new Blob(['synthetic library']), {contentType:'text/plain'}), 'service-only synthetic library fixture');
  assert.ok((await admin.storage.from('library-content').update(libraryPath, new Blob(['changed']), {contentType:'text/plain'})).error, 'direct staff library update disabled');
  // Storage delete may return success with no affected rows under RLS; verify bytes.
  await admin.storage.from('library-content').remove([libraryPath]);
  const afterDelete = ok(await service.storage.from('library-content').download(libraryPath), 'library remains after denied delete');
  assert.equal(await afterDelete.text(), 'synthetic library');
  const item = ok(await admin.from('library_items').insert({title:'Synthetic library',type:'guide',is_free:false,course_id:course.id,file_url:libraryPath}).select('id').single(), 'create library metadata');
  const refs = [libraryPath, `${url}/storage/v1/object/public/library-content/${libraryPath}`, `${url}/storage/v1/object/sign/library-content/${libraryPath}?token=synthetic`];
  for (const ref of refs) {
    ok(await admin.from('library_items').update({file_url:ref}).eq('id',item.id), 'set library reference');
    const signed=ok(await student.storage.from('library-content').createSignedUrl(libraryPath,60), 'authorized signed library URL');
    const downloaded=await fetch(signed.signedUrl);
    assert.equal(downloaded.status,200); assert.equal(await downloaded.text(),'synthetic library');
    assert.ok((await other.storage.from('library-content').createSignedUrl(libraryPath,60)).error, 'unrelated library signing denied');
  }
  stage = 'signed library expiration';
  const short=ok(await student.storage.from('library-content').createSignedUrl(libraryPath,1),'short signed library URL');
  await new Promise(resolve=>setTimeout(resolve,4000));
  assert.ok(!(await fetch(short.signedUrl)).ok,'expired signed URL denied');
  stage = 'synthetic object backup';
  const original = ok(await service.storage.from('student-qrs').download(path), 'backup synthetic object');
  const backupPath = join(tmpdir(), `gdi-object-${crypto.randomUUID()}`);
  await writeFile(backupPath, Buffer.from(await original.arrayBuffer()), {mode:0o600,flag:'wx'});
  stage = 'synthetic object restore';
  ok(await service.storage.createBucket('gdi-restore-probe', {public:false}), 'create restore bucket');
  const bytes = await readFile(backupPath);
  ok(await service.storage.from('gdi-restore-probe').upload('restored.txt', bytes, {contentType:'text/plain'}), 'restore object');
  const restored = ok(await service.storage.from('gdi-restore-probe').download('restored.txt'), 'read restored object');
  assert.deepEqual(Buffer.from(await restored.arrayBuffer()), bytes);
  // This exact synthetic bucket and object were created by this local-only test.
  ok(await service.storage.from('gdi-restore-probe').remove(['restored.txt']), 'remove local restore object');
  ok(await service.storage.deleteBucket('gdi-restore-probe'), 'remove local restore bucket');
  stage = 'disabled QR edge function';
  const session=ok(await admin.auth.getSession(),'admin session').session;
  assert.ok(session?.access_token);
  const qrResponse=await fetch(`${url}/functions/v1/generate-student-qr`,{method:'POST',headers:{apikey:anon,Authorization:`Bearer ${session.access_token}`,'Content-Type':'application/json'},body:JSON.stringify({student_id:studentRow.id})});
  if (qrResponse.status !== 503) throw new Error(`QR function status=${qrResponse.status}`);
  assert.equal((await qrResponse.json()).error,'QR issuance is unavailable.');
  stage = 'role management authorization';
  assert.ok((await student.rpc('admin_set_profile_role',{p_profile_id:users[1].user.id,p_new_role:'admin'})).error, 'student role management denied');
  assert.ok((await admin.rpc('admin_set_profile_role',{p_profile_id:users[0].user.id,p_new_role:'teacher'})).error, 'self role change denied');
  assert.ok((await admin.rpc('admin_set_profile_role',{p_profile_id:users[2].user.id,p_new_role:'employee_marketing'})).error, 'admin role RPC denied');
  assert.ok((await admin.from('profiles').update({role:'employee_marketing'}).eq('id',users[2].user.id)).error, 'direct role update denied');
  assert.equal(ok(await service.from('profiles').select('role').eq('id',users[2].user.id).single(), 'verify role').role,'student');
  console.log('PASS synthetic local Auth, verified MFA, direct RLS, enrollment, disabled-feature boundaries, library and object backup/restore.');
} catch (error) {
  // Do not print sessions, JWTs, passwords or request/response bodies.
  const message = error instanceof Error ? error.message : 'unexpected error';
  const firstLine = message.split('\n')[0];
  const safe = /^[A-Za-z0-9 _.:=()/-]{1,180}$/.test(firstLine) ? firstLine : 'details withheld';
  console.error(`::error title=Isolated integration failure::stage=${stage}; ${safe}`);
  process.exitCode = 1;
}
