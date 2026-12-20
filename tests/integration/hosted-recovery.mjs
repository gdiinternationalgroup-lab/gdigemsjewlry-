// Hosted source is hard-pinned; all recovery writes go only to a local stack.
// Sensitive manifests and bytes stay in RUNNER_TEMP and are never printed.
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';
import { RecoveryOperationError } from './recovery-diagnostics.mjs';

const mode = process.argv[2];
assert.ok(['create','backup-storage','restore-storage','verify','cleanup'].includes(mode));
const source = ['create','backup-storage','cleanup'].includes(mode);
// Rehearsal mode is local-only and cannot connect to the hosted source.
const localOnly = process.env.GDI_RECOVERY_LOCAL_ONLY === '1';
const expected = source ? (localOnly ? 'http://127.0.0.1:54321' : 'https://qxzraecsywjqefjzsmca.supabase.co') : 'http://127.0.0.1:55321';
assert.equal(new URL(process.env.API_URL).origin, expected);
const u = new URL(process.env.API_URL); assert.equal(u.pathname, '/'); assert.equal(u.search, ''); assert.equal(u.hash, '');
const root = process.env.RUNNER_TEMP; assert.ok(root?.startsWith('/'));
const fixtureFile = path.join(root, 'gdi-hosted-recovery-fixture.json');
const storageDir = path.join(root, 'gdi-hosted-storage');
const storageManifest = path.join(root, 'gdi-hosted-storage.json');
const options = {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
assert.ok(process.env.ANON_KEY && process.env.SERVICE_ROLE_KEY);
const service = createClient(u.href,process.env.SERVICE_ROLE_KEY,options);
const client = createClient(u.href,process.env.ANON_KEY,options);
const student = createClient(u.href,process.env.ANON_KEY,options);
const other = createClient(u.href,process.env.ANON_KEY,options);
function ok(r,label){if(r.error)throw new RecoveryOperationError(label,r.error);return r.data;}
async function operation(label, call) {
 stage = label;
 try { return ok(await call(), label); }
 catch (error) { if (error instanceof RecoveryOperationError) throw error; throw new RecoveryOperationError(label,error); }
}
function oneRow(rows, label) {
 if (!Array.isArray(rows) || rows.length !== 1) throw new RecoveryOperationError(label, {});
 return rows[0];
}
async function save(file,data){await writeFile(file,JSON.stringify(data),{mode:0o600});}
function totp(secret){let b='';for(const c of secret.replace(/=+$/,'').toUpperCase()){const n='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c);assert.ok(n>=0);b+=n.toString(2).padStart(5,'0');}const k=Buffer.from((b.match(/.{8}/g)||[]).map(x=>parseInt(x,2)));const t=Buffer.alloc(8);t.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const h=createHmac('sha1',k).update(t).digest(),i=h[19]&15;return String((h.readUInt32BE(i)&0x7fffffff)%1000000).padStart(6,'0');}
let stage='initialization'; let browser;
try {
 if(mode==='create') {
  const runId=randomUUID(), password=`Recovery-${randomUUID()}-aA1!`;
  const f={runId,password,users:[],objects:[]}; await save(fixtureFile,f);
  for(const kind of ['admin','student','other']) {
   const email=`gdi-test-${runId}-${kind}@example.invalid`;
   const user=(await operation(`auth.create_${kind}`,()=>service.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{gdi_test_run:runId}}))).user;
   f.users.push({id:user.id,email}); await save(fixtureFile,f);
  }
  // Match the accepted hosted flow: AAL2 admin and the student's enrollment
  // RPC, rather than relying on broad service-role table mutations.
  await operation('profile.assign_admin',()=>service.from('profiles').update({role:'admin'}).eq('id',f.users[0].id));
  await operation('auth.admin_sign_in',()=>client.auth.signInWithPassword({email:f.users[0].email,password}));
  await operation('auth.student_sign_in',()=>student.auth.signInWithPassword({email:f.users[1].email,password}));
  const factor=await operation('mfa.enroll',()=>client.auth.mfa.enroll({factorType:'totp'}));
  const challenge=await operation('mfa.challenge',()=>client.auth.mfa.challenge({factorId:factor.id}));
  await operation('mfa.verify',()=>client.auth.mfa.verify({factorId:factor.id,challengeId:challenge.id,code:totp(factor.totp.secret)}));
  const assurance=await operation('mfa.assurance',()=>client.auth.mfa.getAuthenticatorAssuranceLevel());
  if(assurance.currentLevel!=='aal2')throw new RecoveryOperationError('mfa.assurance',{});
  f.totp=factor.totp.secret; await save(fixtureFile,f);
  const course=await operation('course.create',()=>client.from('courses').insert({title:`Recovery synthetic ${runId}`,category:'online',format:'test'}).select('id').single()); f.courseId=course.id;
  const row=await operation('student.read_own',()=>student.from('students').select('id').eq('profile_id',f.users[1].id).single());
  await operation('enrollment.request',()=>student.rpc('enroll_current_student',{p_course_id:course.id}));
  const pending=await operation('enrollment.read_pending',()=>student.from('enrollments').select('status').eq('course_id',course.id).single());
  if(pending.status!=='pending')throw new RecoveryOperationError('enrollment.read_pending',{});
  const active=oneRow(await operation('enrollment.activate',()=>client.from('enrollments').update({status:'active'}).eq('student_id',row.id).eq('course_id',course.id).select('status')),'enrollment.activate');
  if(active.status!=='active')throw new RecoveryOperationError('enrollment.activate',{});
  const approved=oneRow(await operation('student.approve',()=>client.from('students').update({status:'active'}).eq('id',row.id).select('status')),'student.approve');
  if(approved.status!=='active')throw new RecoveryOperationError('student.approve',{});
  const objectPath=`synthetic/${runId}/resource.txt`, content=`GDI recovery fixture ${runId}`;
  await operation('storage.upload_fixture',()=>service.storage.from('library-content').upload(objectPath,new Blob([content]),{contentType:'text/plain'}));
  f.objects.push({bucket:'library-content',path:objectPath}); f.objectPath=objectPath; f.content=content; await save(fixtureFile,f);
  await operation('library.create_metadata',()=>client.from('library_items').insert({title:`Recovery synthetic ${runId}`,type:'guide',is_free:false,course_id:course.id,file_url:objectPath}));
  await save(fixtureFile,f); console.log('PASS hosted synthetic recovery fixture created.');
 } else if(mode==='backup-storage') {
  stage='enumerate private staging buckets';
  const buckets=await operation('storage.list_buckets',()=>service.storage.listBuckets());
  assert.deepEqual(buckets.map(x=>x.id).sort(),['library-content','student-qrs']);
  assert.ok(buckets.every(x=>x.public===false));
  await mkdir(storageDir,{mode:0o700}); const entries=[]; let total=0;
  async function list(bucket,prefix){
   for(let offset=0;;offset+=100){
    const items=await operation('storage.list_objects',()=>service.storage.from(bucket).list(prefix,{limit:100,offset,sortBy:{column:'name',order:'asc'}}));
    for(const item of items){
     const key=prefix?`${prefix}/${item.name}`:item.name;
     if(item.id===null){await list(bucket,key);continue;}
     const blob=await operation('storage.backup_object',()=>service.storage.from(bucket).download(key));
     const bytes=Buffer.from(await blob.arrayBuffer()); total+=bytes.length;
     assert.ok(total<=512*1024*1024,'storage export exceeds limit');
     const file=randomUUID(); await writeFile(path.join(storageDir,file),bytes,{mode:0o600,flag:'wx'});
     entries.push({bucket,key,file,contentType:blob.type||'application/octet-stream'});
    }
    if(items.length<100)break;
   }
  }
  for(const bucket of buckets)await list(bucket.id,'');
  await save(storageManifest,entries); console.log('PASS private staging bucket bytes exported to runner-only storage.');
 } else if(mode==='restore-storage') {
  stage='restore object bytes to local stack';
  const entries=JSON.parse(await readFile(storageManifest,'utf8'));
  for(const entry of entries){
   assert.ok(['library-content','student-qrs'].includes(entry.bucket)); assert.match(entry.file,/^[0-9a-f-]{36}$/);
   const bytes=await readFile(path.join(storageDir,entry.file));
   await operation('storage.restore_object',()=>service.storage.from(entry.bucket).upload(entry.key,bytes,{contentType:entry.contentType,upsert:false}));
   const restored=await operation('storage.verify_object',()=>service.storage.from(entry.bucket).download(entry.key));
   assert.deepEqual(Buffer.from(await restored.arrayBuffer()),bytes);
  }
  console.log('PASS exported object bytes restored and compared locally.');
 } else if(mode==='verify') {
  stage='verify recovered synthetic authentication and RLS';
  const f=JSON.parse(await readFile(fixtureFile,'utf8'));
  await operation('auth.restored_student_sign_in',()=>student.auth.signInWithPassword({email:f.users[1].email,password:f.password}));
  await operation('auth.restored_other_sign_in',()=>other.auth.signInWithPassword({email:f.users[2].email,password:f.password}));
  const own=await operation('enrollment.restored_student_read',()=>student.from('enrollments').select('course_id,status')); assert.ok(own.some(x=>x.course_id===f.courseId&&x.status==='active'));
  const others=await operation('enrollment.restored_other_read',()=>other.from('enrollments').select('course_id,status')); assert.ok(!others.some(x=>x.course_id===f.courseId));
  const signed=await operation('storage.restored_authorized_url',()=>student.storage.from('library-content').createSignedUrl(f.objectPath,60));
  const response=await fetch(signed.signedUrl); assert.equal(response.status,200); assert.equal(await response.text(),f.content);
  assert.ok((await other.storage.from('library-content').createSignedUrl(f.objectPath,60)).error);
  stage='verify recovered admin MFA';
  await operation('auth.restored_admin_sign_in',()=>client.auth.signInWithPassword({email:f.users[0].email,password:f.password}));
  const factors=await operation('mfa.restored_list',()=>client.auth.mfa.listFactors()); const factor=factors.totp.find(x=>x.status==='verified'); assert.ok(factor);
  const challenge=await operation('mfa.restored_challenge',()=>client.auth.mfa.challenge({factorId:factor.id}));
  await operation('mfa.restored_verify',()=>client.auth.mfa.verify({factorId:factor.id,challengeId:challenge.id,code:totp(f.totp)}));
  const assurance=await operation('mfa.restored_assurance',()=>client.auth.mfa.getAuthenticatorAssuranceLevel());
  if(assurance.currentLevel!=='aal2')throw new RecoveryOperationError('mfa.restored_assurance',{});
  const course=await operation('course.restored_read',()=>client.from('courses').select('title').eq('id',f.courseId).single()); assert.equal(course.title,`Recovery synthetic ${f.runId}`);
  stage='verify local recovery application';
  browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']}); const page=await browser.newPage(); page.setDefaultTimeout(30000);
  await page.goto('http://127.0.0.1:13248/login'); await page.locator('input[type=email]').fill(f.users[0].email); await page.locator('input[type=password]').fill(f.password);
  await page.getByRole('button',{name:'Sign In to Master OS'}).click(); await page.waitForURL(/\/mfa/); await page.locator('#totp-code').fill(totp(f.totp));
  await page.getByRole('button',{name:'Verify and continue'}).click(); await page.waitForURL(/\/dashboard/);
  await page.goto('http://127.0.0.1:13248/academy/courses'); await page.getByText(`Recovery synthetic ${f.runId}`,{exact:true}).waitFor();
  console.log('PASS recovered fixture Auth, MFA, RLS, storage authorization and application browser.');
 } else {
  stage='narrow hosted fixture cleanup';
  let f; try {f=JSON.parse(await readFile(fixtureFile,'utf8'));} catch(e){if(e.code==='ENOENT'){console.log('No recovery fixture manifest to clean.');process.exit(0);}throw e;}
  assert.match(f.runId,/^[0-9a-f-]{36}$/); let failures=0;
  for(const obj of f.objects){
   assert.equal(obj.bucket,'library-content'); assert.equal(obj.path,`synthetic/${f.runId}/resource.txt`);
   try {if((await service.storage.from(obj.bucket).remove([obj.path])).error)failures++;} catch{failures++;}
  }
  for(const user of f.users){
   try {
    assert.match(user.id,/^[0-9a-f-]{36}$/); assert.ok(['admin','student','other'].some(k=>user.email===`gdi-test-${f.runId}-${k}@example.invalid`));
    const current=await operation('auth.cleanup_lookup',()=>service.auth.admin.getUserById(user.id));
    assert.equal(current.user.email,user.email); assert.equal(current.user.user_metadata.gdi_test_run,f.runId);
    if((await service.auth.admin.deleteUser(user.id)).error)failures++;
   } catch {failures++;}
  }
  if(failures)throw new Error('cleanup failed');
  console.log('PASS registered hosted synthetic users and objects cleaned; synthetic course/library metadata intentionally remains.');
 }
} catch (error) {
 if(error instanceof RecoveryOperationError) {
  console.error(`::error title=Hosted staging recovery::operation=${error.label}; code=${error.safeCode}; status=${error.safeStatus}; details withheld`);
 } else {
  console.error(`::error title=Hosted staging recovery::stage=${stage}; details withheld`);
 }
 process.exitCode=1;
}
finally {if(browser)await browser.close();}
