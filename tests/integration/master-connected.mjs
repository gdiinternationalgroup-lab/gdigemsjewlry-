// Browser and Docker application against disposable local Supabase only.
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { chromium } from 'playwright';
import { createClient } from '@supabase/supabase-js';
const url = new URL(process.env.API_URL || 'http://invalid');
assert.equal(url.protocol, 'http:'); assert.equal(url.hostname, '127.0.0.1'); assert.equal(url.port, '54321');
assert.ok(process.env.ANON_KEY && process.env.SERVICE_ROLE_KEY);
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const service=createClient(url.href, process.env.SERVICE_ROLE_KEY,options);
const studentClient=createClient(url.href, process.env.ANON_KEY,options);
const base='http://127.0.0.1:13247';
function ok(r,label){if(r.error)throw new Error(`${label}: ${r.error.code || r.error.status || 'failed'}`);return r.data;}
function totp(secret){let bits='';for(const c of secret.replace(/=+$/,'').toUpperCase()){const n='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c);assert.ok(n>=0);bits+=n.toString(2).padStart(5,'0');}const key=Buffer.from((bits.match(/.{8}/g)||[]).map(b=>parseInt(b,2)));const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const hash=createHmac('sha1',key).update(counter).digest();const i=hash[19]&15;return String((hash.readUInt32BE(i)&0x7fffffff)%1000000).padStart(6,'0');}
let stage='fixture creation'; let browser;
try {
  const password=`Synthetic-${randomUUID()}-aA1!`;
  const staffEmail=`staff-${randomUUID()}@example.invalid`;
  const studentEmail=`student-${randomUUID()}@example.invalid`;
  const staff=ok(await service.auth.admin.createUser({email:staffEmail,password,email_confirm:true,user_metadata:{full_name:'Connected Synthetic Admin'}}),'create admin').user;
  const learner=ok(await service.auth.admin.createUser({email:studentEmail,password,email_confirm:true,user_metadata:{full_name:'Connected Synthetic Learner'}}),'create student').user;
  ok(await service.from('profiles').update({role:'admin'}).eq('id',staff.id),'set admin');
  ok(await studentClient.auth.signInWithPassword({email:studentEmail,password}),'student sign in');
  browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
  const page=await browser.newPage(); page.setDefaultTimeout(25000);
  stage='anonymous route rejection';
  await page.goto(`${base}/dashboard`); await page.waitForURL(/\/login/);
  stage='admin UI login';
  await page.locator('input[type=email]').fill(staffEmail); await page.locator('input[type=password]').fill(password); await page.getByRole('button',{name:'Sign In to Master OS'}).click();
  await page.waitForURL(/\/mfa/);
  stage='AAL1 dashboard rejection';
  const beforeMfa = await page.request.get(`${base}/dashboard`, { maxRedirects: 0 });
  assert.ok([302, 303, 307, 308].includes(beforeMfa.status()), 'AAL1 dashboard must redirect');
  assert.ok((beforeMfa.headers().location || '').includes('/mfa'), 'AAL1 dashboard must require MFA');
  stage='UI MFA enrollment';
  await page.getByRole('button',{name:'Set up an authenticator'}).click();
  // Inspect only the scheme, never record QR data or the enrollment secret.
  const qr = page.getByAltText('One-time authenticator enrollment QR');
  await qr.waitFor();
  assert.ok(/^data:image\//.test(await qr.getAttribute('src') || ''), 'QR must use an inline image');
  await page.getByText('Show setup key if QR scanning is unavailable').click();
  const secret=(await page.locator('details code').innerText()).trim();
  await page.locator('#totp-code').fill(totp(secret));
  await page.getByRole('button',{name:'Verify and continue'}).click();
  await page.waitForURL(/\/dashboard/);
  await page.getByText('Ecosystem Command Overview').waitFor();
  stage='disabled staff routes';
  for (const path of ['/academy/attendance','/academy/online-classes','/academy/jobs','/feedback','/qr-attendance','/students/00000000-0000-4000-8000-000000000000']) {
    const response=await page.request.get(`${base}${path}`,{maxRedirects:0});
    if (response.status() !== 403) throw new Error(`${path} status=${response.status()}`);
  }
  for (const path of ['/api/attendance/scan.png', '/academy/attendance/fake.svg']) {
    const response=await page.request.get(`${base}${path}`,{maxRedirects:0});
    if (response.status() !== 403) throw new Error(`extension route status=${response.status()}`);
  }
  const scan=await page.request.post(`${base}/api/attendance/scan`,{data:{qr_code:'synthetic'},maxRedirects:0});
  if (scan.status() !== 403) throw new Error(`scan status=${scan.status()}`);
  assert.equal(await page.getByRole('link',{name:'QR Scanner & Vouchers'}).count(),0);
  stage='employee directory UI';
  await page.goto(`${base}/employees`);
  await page.getByText('Employee & Role Management').waitFor();
  await page.getByText('Connected Synthetic Admin').first().waitFor();
  stage='course creation UI';
  await page.goto(`${base}/academy/courses`);
  await page.getByPlaceholder('Course Title').fill('Connected Synthetic Course');
  await page.getByRole('button',{name:'Publish Course'}).click();
  await page.getByText('Connected Synthetic Course',{exact:true}).waitFor();
  const course=ok(await service.from('courses').select('id').eq('title','Connected Synthetic Course').single(),'verify course');
  stage='student enrollment API';
  ok(await studentClient.rpc('enroll_current_student',{p_course_id:course.id}),'enroll');
  assert.equal(ok(await studentClient.from('enrollments').select('status').eq('course_id',course.id).single(),'read enrollment').status,'pending');
  stage='student approval UI';
  await page.goto(`${base}/academy/students`);
  const row=page.getByRole('row').filter({hasText:'Connected Synthetic Learner'});
  await row.waitFor(); await row.getByRole('button',{name:'Approve',exact:true}).click();
  await row.getByText('active',{exact:true}).waitFor();
  const student=ok(await service.from('students').select('status').eq('profile_id',learner.id).single(),'verify approval');
  assert.equal(student.status,'active');
  stage='student rejection UI';
  await row.getByRole('button',{name:'Reject',exact:true}).click();
  await row.getByText('rejected',{exact:true}).waitFor();
  assert.equal(ok(await service.from('students').select('status').eq('profile_id',learner.id).single(),'verify rejection').status,'rejected');
  stage='student denied staff UI';
  const other=await browser.newPage(); await other.goto(`${base}/login`);
  await other.locator('input[type=email]').fill(studentEmail); await other.locator('input[type=password]').fill(password); await other.getByRole('button',{name:'Sign In to Master OS'}).click();
  await other.waitForURL(/\/unauthorized/);
  stage='staff logout and protected-session rejection';
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto(`${base}/dashboard`);
  await page.getByRole('button',{name:'Sign Out'}).click();
  await page.waitForURL(/\/login/);
  await page.goto(`${base}/dashboard`);
  await page.waitForURL(/\/login/);
  console.log('PASS connected browser login, MFA enrollment, dashboard, course creation, employee directory, student approval, enrollment API, nonstaff rejection and logout.');
} catch(e) { const first=e instanceof Error?e.message.split('\n')[0]:'failed'; const safe=/^[A-Za-z0-9 _.:=()/-]{1,180}$/.test(first)?first:'details withheld';console.error(`::error title=Connected application failure::stage=${stage}; ${safe}`);process.exitCode=1; }
finally {if(browser)await browser.close();}
