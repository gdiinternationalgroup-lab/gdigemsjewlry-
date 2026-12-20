// Synthetic fixture/recovery verification; only the two local runner ports are accepted.
import { createHmac, randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';
const mode=process.argv[2];
const port=mode==='create'?54321:55321;
if (!['create','restore'].includes(mode)) throw new Error('Invalid mode');
const u=new URL(process.env.API_URL || 'http://invalid');
assert.equal(u.protocol,'http:'); assert.equal(u.hostname,'127.0.0.1'); assert.equal(u.port,String(port));
const file=process.env.GDI_RECOVERY_FIXTURE;
assert.ok(file && file.startsWith('/'), 'Isolated temporary fixture path required');
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const service=createClient(u.href, process.env.SERVICE_ROLE_KEY,opts);
const client=createClient(u.href, process.env.ANON_KEY,opts);
const student=createClient(u.href, process.env.ANON_KEY,opts);
function ok(r,label){if(r.error)throw new Error(`${label}: ${r.error.code||r.error.status||'failed'}`);return r.data;}
function totp(secret){let b='';for(const c of secret.replace(/=+$/,'').toUpperCase()){const n='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c);assert.ok(n>=0);b+=n.toString(2).padStart(5,'0');}const k=Buffer.from((b.match(/.{8}/g)||[]).map(x=>parseInt(x,2)));const t=Buffer.alloc(8);t.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const h=createHmac('sha1',k).update(t).digest(),i=h[19]&15;return String((h.readUInt32BE(i)&0x7fffffff)%1000000).padStart(6,'0');}
let stage='start'; let browser;
try {
 if(mode==='create') {
  const password=`Recovery-${randomUUID()}-aA1!`;
  const email=`recovery-admin-${randomUUID()}@example.invalid`;
  const studentEmail=`recovery-student-${randomUUID()}@example.invalid`;
  stage='create synthetic users';
  const admin=ok(await service.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:'Recovery Synthetic Admin'}}),'create admin').user;
  const learner=ok(await service.auth.admin.createUser({email:studentEmail,password,email_confirm:true,user_metadata:{full_name:'Recovery Synthetic Learner'}}),'create student').user;
  ok(await service.from('profiles').update({role:'admin'}).eq('id',admin.id),'set admin');
  ok(await client.auth.signInWithPassword({email,password}),'admin login');
  const factor=ok(await client.auth.mfa.enroll({factorType:'totp'}),'enroll MFA');
  const challenge=ok(await client.auth.mfa.challenge({factorId:factor.id}),'challenge');
  ok(await client.auth.mfa.verify({factorId:factor.id,challengeId:challenge.id,code:totp(factor.totp.secret)}),'verify MFA');
  stage='create synthetic application data';
  const course=ok(await client.from('courses').insert({title:'Recovery synthetic course',category:'online',format:'test'}).select('id').single(),'create course');
  const s=ok(await service.from('students').select('id').eq('profile_id',learner.id).single(),'student');
  ok(await service.from('students').update({status:'active'}).eq('id',s.id),'approve student');
  ok(await service.from('enrollments').insert({student_id:s.id,course_id:course.id,status:'active'}),'enroll');
  const path=`recovery/${randomUUID()}.txt`, content='recovery-only synthetic storage bytes';
  ok(await service.storage.from('library-content').upload(path,new Blob([content]),{contentType:'text/plain'}),'upload object');
  ok(await client.from('library_items').insert({title:'Recovery synthetic item',type:'guide',is_free:false,course_id:course.id,file_url:path}),'library metadata');
  await writeFile(file,JSON.stringify({email,studentEmail,password,totp:factor.totp.secret,courseId:course.id,path,content}),{mode:0o600,flag:'wx'});
  console.log('PASS synthetic recovery fixture created in source stack.');
 } else {
  const f=JSON.parse(await readFile(file,'utf8'));
  stage='restore object bytes';
  ok(await service.storage.from('library-content').upload(f.path,new Blob([f.content]),{contentType:'text/plain'}),'restore object');
  stage='restored student authentication and RLS';
  ok(await student.auth.signInWithPassword({email:f.studentEmail,password:f.password}),'restored student login');
  const own=ok(await student.from('enrollments').select('course_id,status'),'own enrollments');
  assert.ok(own.some(x=>x.course_id===f.courseId && x.status==='active'));
  const result=ok(await student.storage.from('library-content').createSignedUrl(f.path,60),'restored storage authorization');
  const response=await fetch(result.signedUrl); assert.equal(response.status,200); assert.equal(await response.text(),f.content);
  stage='restored admin authentication and MFA';
  ok(await client.auth.signInWithPassword({email:f.email,password:f.password}),'restored admin login');
  const fs=ok(await client.auth.mfa.listFactors(),'restored MFA factors');
  const factor=fs.totp.find(x=>x.status==='verified'); assert.ok(factor);
  const ch=ok(await client.auth.mfa.challenge({factorId:factor.id}),'restored MFA challenge');
  ok(await client.auth.mfa.verify({factorId:factor.id,challengeId:ch.id,code:totp(f.totp)}),'restored MFA verify');
  const course=ok(await client.from('courses').select('title').eq('id',f.courseId).single(),'restored course');
  assert.equal(course.title,'Recovery synthetic course');
  stage='restored application browser sign in';
  browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
  const page=await browser.newPage(); page.setDefaultTimeout(30000);
  await page.goto('http://127.0.0.1:13248/login');
  await page.locator('input[type=email]').fill(f.email);await page.locator('input[type=password]').fill(f.password);await page.getByRole('button',{name:'Sign In to Master OS'}).click();
  await page.waitForURL(/\/mfa/); await page.locator('#totp-code').fill(totp(f.totp));
  await page.getByRole('button',{name:'Verify and continue'}).click(); await page.waitForURL(/\/dashboard/);
  await page.goto('http://127.0.0.1:13248/academy/courses');await page.getByText('Recovery synthetic course',{exact:true}).waitFor();
  console.log('PASS independent restored Auth MFA, app course, student RLS and object bytes.');
 }
} catch(e) {const first=e instanceof Error?e.message.split('\n')[0]:'failed';const safe=/^[A-Za-z0-9 _.:=()/-]{1,180}$/.test(first)?first:'details withheld';console.error(`::error title=Independent recovery failure::stage=${stage}; ${safe}`);process.exitCode=1;}
finally {if(browser)await browser.close();}
