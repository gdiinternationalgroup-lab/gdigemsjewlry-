"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Bell, BookOpen, CalendarDays, CircleHelp, Handshake, Home, LogIn, LogOut, Newspaper, QrCode, UserRound } from "lucide-react";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { studentBackendReady, studentSignupEnabled } from "@/lib/config";
import { signupVerificationRequest } from "@/lib/signup-verification";
import { existingAccountOtpRequest, existingAccountOtpVerification } from "@/lib/existing-account-otp";
import { readStudentAccount, type StudentData } from "@/lib/student-data";
import { AboutGdi } from "./AboutGdi";
import { CourseGuide } from "./CourseGuide";
import { InstallPanel } from "./InstallPanel";
import { PremiumMembership, type PremiumTarget } from "./PremiumMembership";

type View = "home" | "courses" | "feed" | "notifications" | "events" | "partnership" | "premium" | "qr" | "profile" | "about" | "settings";
type AuthMode = "login" | "signup" | "verify-signup" | "recovery" | "email-otp" | "verify-email-otp";

export function StudentApp() {
  const [view, setView] = useState<View>("home");
  const [premiumTarget, setPremiumTarget] = useState<PremiumTarget | null>(null);
  const [profileItem, setProfileItem] = useState<string | null>(null);
  const [mode, setMode] = useState<AuthMode>("login");
  const [student, setStudent] = useState<StudentData | null>(null);
  const [accountState, setAccountState] = useState<"loading" | "signed-out" | "student" | "unavailable" | "not-student">("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);

  const refresh = useCallback(async () => {
    const current = ++generation.current;
    setStudent(null);
    if (!studentBackendReady) { setStudent(null); setAccountState("unavailable"); return; }
    setAccountState("loading");
    // The request may complete after sign-out or a newer refresh; never
    // repopulate the screen with a stale response.
    try {
      const result = await readStudentAccount(createBrowserSupabaseClient());
      if (current !== generation.current) return;
      setStudent(result.student);
      setAccountState(result.state);
    } catch {
      if (current === generation.current) { setStudent(null); setAccountState("unavailable"); }
    }
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator && window.isSecureContext) void navigator.serviceWorker.register("/sw.js").catch(() => {});
    void refresh();
    if (!studentBackendReady) return;
    const tracker = generation;
    let timer: number | undefined;
    const { data: { subscription } } = createBrowserSupabaseClient().auth.onAuthStateChange(() => {
      // Avoid querying Supabase inside its auth callback lock.
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void refresh(), 0);
    });
    return () => { window.clearTimeout(timer); tracker.current++; subscription.unsubscribe(); };
  }, [refresh]);

  const openGrantedFeature = useCallback((target: PremiumTarget) => { setView(target); setPremiumTarget(null); }, []);
  function showPremium(target: PremiumTarget | null) { setPremiumTarget(target); setView("premium"); }

  async function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice("");
    if (!studentBackendReady || ((mode === "signup" || mode === "verify-signup") && !studentSignupEnabled)) { setNotice("This account service is not enabled in this environment."); return; }
    setBusy(true);
    try {
      const supabase = createBrowserSupabaseClient();
      if (mode === "email-otp") {
        const request = existingAccountOtpRequest(email, window.location.origin);
        if (!request) throw new Error("Invalid request");
        // Keep the same user-facing response for unknown accounts and delivery failures.
        try { await supabase.auth.signInWithOtp(request); } catch { /* generic response below */ }
        setOtpEmail(request.email); setVerificationCode(""); setPassword(""); setMode("verify-email-otp");
        setNotice("If this account can receive sign-in email, check for a code or link.");
      } else if (mode === "verify-email-otp") {
        const request = existingAccountOtpVerification(otpEmail, verificationCode);
        if (!request) throw new Error("Verification details unavailable");
        const { error } = await supabase.auth.verifyOtp(request);
        if (error) throw error;
        setVerificationCode(""); setOtpEmail(""); setMode("login");
        await refresh(); setNotice(""); if (premiumTarget) setView("premium");
      } else if (mode === "recovery") {
        const redirectTo = `${window.location.origin}/auth/callback?next=/reset`;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
        if (error) throw error;
        setNotice("If an account can receive recovery mail, check your email for the next step.");
      } else if (mode === "signup") {
        // Account roles must be assigned and enforced by the server, never by client metadata.
        const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
        if (error) throw error;
        setSignupEmail(email.trim()); setVerificationCode(""); setPassword(""); setMode("verify-signup");
        setNotice("Check your email for a verification code or link. Account creation is not an admission application.");
      } else if (mode === "verify-signup") {
        const request = signupVerificationRequest(signupEmail, verificationCode);
        if (!request) throw new Error("Verification details unavailable");
        const { error } = await supabase.auth.verifyOtp(request);
        if (error) throw error;
        setVerificationCode(""); setSignupEmail(""); setMode("login");
        await refresh(); setNotice("Email verification completed. Admission approval is separate.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setPassword(""); await refresh(); setNotice(""); if (premiumTarget) setView("premium");
      }
    } catch { setNotice("The request could not be completed. Check your details or contact Admissions."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    if (!studentBackendReady) return;
    setBusy(true);
    generation.current++;
    setStudent(null);
    setAccountState("loading");
    try {
      const { error } = await createBrowserSupabaseClient().auth.signOut();
      if (error) throw error;
      setStudent(null); setAccountState("signed-out"); setNotice("Signed out.");
    } catch { setAccountState("unavailable"); setNotice("Sign-out could not be confirmed. Please retry."); }
    finally { setBusy(false); }
  }

  const nav: { id: View; label: string; Icon: typeof Home }[] = [
    { id: "home", label: "Home", Icon: Home }, { id: "courses", label: "Courses", Icon: BookOpen },
    { id: "feed", label: "Live Feed", Icon: Newspaper }, { id: "notifications", label: "Notifications", Icon: Bell }, { id: "profile", label: "Profile", Icon: UserRound },
  ];

  return <div className="app-shell">
    <header className="header"><div className="header-inner"><Image src="/images/icon-192.png" width={58} height={58} alt="GDI Academy logo" className="logo" priority /><div><span className="brand-kicker">GDI INTERNATIONAL ACADEMY OF GEM AND JEWELLERY</span><span className="brand-name">GDI Mobile App</span></div><a className="header-help" href="mailto:gdiinternationalgroup@gmail.com"><CircleHelp size={18} /> <span>Contact</span></a></div></header>
    <main className="content">
      <div className="environment" role="status">Development preview · Synthetic staging only · Admissions submission is not yet available</div>
      {view === "home" && <>
        <section className="hero"><div className="hero-copy"><p className="eyebrow light">YOUR ACADEMY, IN YOUR POCKET</p><h1>Learn the art.<br /><em>Shape your future.</em></h1><p>Welcome to GDI International Academy of Gem and Jewellery. Your place to stay connected to your learning journey.</p><button onClick={() => setView("courses")} className="hero-button">Explore courses <span>↗</span></button></div><div className="hero-visual"><Image src="/images/gem-ruby.webp" alt="Illustrative red gemstone; identity and origin are not verified" width={480} height={440} priority /><span>ILLUSTRATIVE GEM IMAGE</span></div></section>
        <InstallPanel />
        {accountState === "student" && student && <section className="student-welcome panel"><div><p className="eyebrow">YOUR STUDENT RECORD</p><h2>Welcome{student.name ? `, ${student.name}` : " back"}.</h2><p>Student status: <strong>{student.status}</strong>. Application, payment and event eligibility are separate and are not yet available here.</p></div><div><span>Current course</span><strong>{(() => { const active = student.enrollments.find((enrollment) => enrollment.status === "active"); return active ? student.enrolledCourses.find((course) => course.id === active.course_id)?.title ?? "Details unavailable" : "No active enrollment found"; })()}</strong><button className="text-button" onClick={() => setView("profile")}>View my courses →</button></div></section>}
        <div className="section-heading"><div><p className="eyebrow">A LITTLE MORE CONNECTED</p><h2>Your academy, all in one place</h2></div><span className="section-note">Built for your journey</span></div>
        <section className="quick-grid"><button className="quick-card" onClick={() => setView("courses")}><span className="icon-box blue"><BookOpen size={22} /></span><strong>Discover courses</strong><small>Explore programmes at the Academy</small><span className="arrow">↗</span></button><button className="quick-card" onClick={() => setView("profile")}><span className="icon-box gold"><UserRound size={22} /></span><strong>My account</strong><small>Sign in and view your student record</small><span className="arrow">↗</span></button><button className="quick-card" onClick={() => setView("notifications")}><span className="icon-box pale"><Bell size={22} /></span><strong>Notifications</strong><small>Updates are not connected yet</small><span className="arrow">↗</span></button></section>
        <section className="premium-home"><div><p className="eyebrow">A NEW MEMBERSHIP · PREVIEW</p><h2>Discover GDI Global Premium</h2><p>Explore a proposed membership for students, professionals and businesses.</p></div><button className="glass-blue" onClick={() => showPremium(null)}>Explore Premium →</button></section>
        <section className="opportunity-actions" aria-label="Events and partnerships"><button className="glass-ruby" onClick={() => showPremium("events")}><CalendarDays size={22} /><span><strong>Global Events</strong><small>Explore event information</small></span><span aria-hidden="true">↗</span></button><button className="glass-blue" onClick={() => showPremium("partnership")}><Handshake size={22} /><span><strong>Become Our Partner</strong><small>Explore partnership information</small></span><span aria-hidden="true">↗</span></button></section>
        <section className="welcome-panel"><div><p className="eyebrow">YOUR NEXT STEP</p><h2>Welcome to the GDI community</h2><p>Already a student? Sign in to see the information available for your account. New applications and existing-student activation are being prepared.</p><button className="outline" onClick={() => setView("profile")}>Go to my account →</button></div><div className="welcome-badge">GDI<span>ACADEMY</span></div></section>
        <div className="info-row"><div><strong>Need a hand?</strong><span>Admissions is here to help.</span></div><a href="mailto:gdiinternationalgroup@gmail.com">Contact Admissions →</a></div>
      </>}
      {view === "courses" && <CourseGuide />}
      {view === "feed" && <section><p className="eyebrow">GDI COMMUNITY</p><h1>Live Feed</h1><p className="intro">A future home for Academy announcements and curated gem and jewellery stories.</p><div className="empty"><Newspaper size={34} /><h2>Live Feed is not available yet</h2><p>Publishing, comments and reactions are not connected. No live market information or engagement is shown in this preview.</p></div></section>}
      {view === "premium" && <PremiumMembership target={premiumTarget} onBack={() => { setPremiumTarget(null); setView("home"); }} onSignIn={() => { setMode("login"); setView("profile"); }} onGranted={openGrantedFeature} />}
      {view === "events" && <section><button className="outline guide-back" onClick={() => setView("home")}>← Back to Home</button><p className="eyebrow">GDI · EVENT INFORMATION</p><h1>Global Events</h1><p className="intro">A future home for approved gem shows, exhibitions, conferences and learning opportunities.</p><div className="empty"><CalendarDays size={34} /><h2>Event listings are not connected yet</h2><p>No event dates, bookings, GDI participation, booths or selling opportunities are confirmed by this preview. Event applications and inquiries cannot be submitted here yet.</p></div><div className="panel opportunity-contact"><h2>Questions?</h2><p>For general information, contact GDI. Please do not send identification documents or sensitive information by email.</p><a href="mailto:gdiinternationalgroup@gmail.com">Contact GDI ↗</a></div></section>}
      {view === "partnership" && <section><button className="outline guide-back" onClick={() => setView("home")}>← Back to Home</button><p className="eyebrow">GDI · INDUSTRY DIALOGUE</p><h1>Become Our Partner</h1><p className="intro">An informational starting point for potential dialogue with businesses, educational institutions, laboratories, event organizers and industry service providers.</p><div className="panel"><h2>Partnership inquiries are not connected yet</h2><p>This preview does not accept proposals or supporting documents, and does not imply a partnership, agreement or approved opportunity. Contact GDI for general information; do not send sensitive documents by email.</p><a href="mailto:gdiinternationalgroup@gmail.com">Contact GDI ↗</a></div></section>}
      {view === "about" && <><button className="outline guide-back" onClick={() => setView("profile")}>← Back to Profile</button><AboutGdi onCourses={() => setView("courses")} /></>}
      {view === "notifications" && <section><p className="eyebrow">STAY CONNECTED</p><h1>Notifications</h1><div className="empty"><Bell size={34} /><h2>Notifications are not available yet</h2><p>This preview is not connected to an announcements or notifications service.</p></div></section>}
      {view === "settings" && <section><button className="outline guide-back" onClick={() => setView("profile")}>← Back to Profile</button><p className="eyebrow">YOUR ACCOUNT</p><h1>Settings</h1><div className="panel"><p>Notification preferences and account settings are not yet connected.</p><button className="outline" onClick={() => setView("about")}>About GDI →</button></div></section>}
      {view === "qr" && <section><p className="eyebrow">STUDENT PASS</p><button className="outline guide-back" onClick={() => setView("profile")}>← Back to Profile</button><h1>My Student ID and QR</h1><div className="empty"><QrCode size={34} /><h2>Your secure pass is coming later</h2><p>QR issuance and scanning remain disabled until the new approval, voucher and security controls are implemented and tested. No pass has been issued here.</p></div></section>}
      {view === "profile" && <section><p className="eyebrow">YOUR ACCOUNT</p><h1>Profile</h1>{premiumTarget && <div className="review-notice">Sign in to check your membership. Secure checkout is not yet available. <button className="text-button" onClick={() => setView("premium")}>Back to membership offer →</button></div>}<div className="profile-menu" aria-label="Profile and settings">{["My Profile", "Edit Personal Information", "Complete Registration", "Registration Status", "My Courses", "My Student ID and QR", "My Vouchers", "My Payments", "Premium Membership", "Account Security", "Notification Preferences", "Settings", "About GDI", "Contact and Support", "Privacy Policy", "Terms and Conditions"].map((item) => <button key={item} onClick={() => { if (item === "About GDI") setView("about"); else if (item === "Premium Membership") showPremium(null); else if (item === "Settings") setView("settings"); else if (item === "My Student ID and QR") setView("qr"); else setProfileItem(item); }} aria-pressed={profileItem === item}>{item}<span aria-hidden="true">→</span></button>)}</div>{profileItem && <div className="panel profile-notice"><button className="outline" onClick={() => setProfileItem(null)}>Close</button><h2>{profileItem}</h2>{profileItem === "Contact and Support" ? <p>Contact <a href="mailto:gdiinternationalgroup@gmail.com">gdiinternationalgroup@gmail.com</a> for assistance.</p> : profileItem === "My Courses" && student ? <p>Your enrollment information is shown in My courses below. Enrollment, approval and payment are separate.</p> : profileItem === "My Profile" && student ? <p>Your student record is shown below.</p> : profileItem === "Privacy Policy" || profileItem === "Terms and Conditions" ? <p>Approved {profileItem.toLowerCase()} content is not yet available in this app.</p> : <p>This feature is not connected yet. No registration, approval, voucher, payment or account-security status can be confirmed here.</p>}</div>}{accountState === "loading" ? <p>Checking account…</p> : accountState === "student" && student ? <div className="profile-layout"><article className="panel"><p className="eyebrow">STUDENT RECORD</p><h2>{student.name || "Student"}</h2><dl><dt>Student ID</dt><dd>{student.number}</dd><dt>Student status</dt><dd>{student.status}</dd></dl><p className="muted">Student status is not a payment confirmation or an event pass.</p><button className="outline" onClick={() => void signOut()} disabled={busy}><LogOut size={16} /> Sign out</button></article><article className="panel"><p className="eyebrow">ENROLLMENTS</p><h2>My courses</h2>{student.enrollments.length ? <ul className="enrollments">{student.enrollments.map((e) => <li key={e.course_id}><strong>{student.enrolledCourses.find((course) => course.id === e.course_id)?.title ?? "Course details unavailable"}</strong><span>{e.status}</span></li>)}</ul> : <p className="muted">No course enrollments were found for this account.</p>}<p className="muted">Payments, vouchers, timetable, attendance, results and certificates are not yet available in this app.</p></article></div> : <div className="auth-layout"><article className="panel"><h2>{mode === "login" ? "Welcome back" : mode === "signup" ? "Create a student account" : mode === "verify-signup" ? "Verify your email" : mode === "email-otp" ? "Email sign-in" : mode === "verify-email-otp" ? "Enter your sign-in code" : "Recover your account"}</h2><p className="muted">{accountState === "not-student" ? "This account is not a student account. Sign out before using another account." : accountState === "unavailable" ? "The approved student backend is unavailable or not configured. No account data is shown." : mode === "email-otp" || mode === "verify-email-otp" ? "Sign in using an email code or link, if enabled for your account." : "Sign in with your student email and password."}</p>{accountState === "not-student" ? <button className="outline" disabled={busy} onClick={() => void signOut()}>Sign out</button> : <form onSubmit={submitAuth}>{mode === "signup" && <><label htmlFor="name">Full name</label><input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required /></>}{mode === "verify-signup" || mode === "verify-email-otp" ? <><p>Enter the code sent to {mode === "verify-signup" ? signupEmail : otpEmail}, or follow the link in your email.</p><label htmlFor="verification-code">Email verification code</label><input id="verification-code" autoComplete="one-time-code" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} maxLength={128} required /></> : <><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></>}<>{mode !== "recovery" && mode !== "verify-signup" && mode !== "email-otp" && mode !== "verify-email-otp" && <><label htmlFor="password">Password</label><input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 12 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} required /></>}</><button disabled={busy || !studentBackendReady || ((mode === "signup" || mode === "verify-signup") && !studentSignupEnabled)}><LogIn size={17} /> {mode === "login" ? "Sign in" : mode === "signup" ? "Create account" : mode === "verify-signup" ? "Verify email" : mode === "email-otp" ? "Send sign-in email" : mode === "verify-email-otp" ? "Verify sign-in code" : "Send recovery link"}</button><div className="auth-links">{mode !== "login" && <button type="button" onClick={() => { setMode("login"); setNotice(""); setVerificationCode(""); setSignupEmail(""); setOtpEmail(""); }}>Sign in</button>}{mode === "login" && <button type="button" disabled={busy} onClick={() => { setMode("email-otp"); setNotice(""); setPassword(""); }}>Sign in with email code or link</button>}{mode !== "recovery" && <button type="button" onClick={() => { setMode("recovery"); setNotice(""); setVerificationCode(""); setSignupEmail(""); }}>Forgot password?</button>}{studentSignupEnabled && mode !== "signup" && <button type="button" onClick={() => { setMode("signup"); setNotice(""); setVerificationCode(""); setSignupEmail(""); }}>Create account</button>}</div></form>}{notice && <p role="status" className="notice">{notice}</p>}</article><aside className="panel muted"><h2>Joining GDI?</h2><p>Account creation, student activation and the full admissions form require additional safeguards and are not open in this preview.</p><p>Please contact Admissions. Do not send identity documents through this preview.</p><a href="mailto:gdiinternationalgroup@gmail.com">Email Admissions ↗</a></aside></div>}</section>}
      <footer className="footer"><div><strong>GDI INTERNATIONAL ACADEMY</strong><span>OF GEM AND JEWELLERY</span><button className="footer-link" onClick={() => setView("about")}>About the Academy →</button></div><p>For installation: on Android use your browser’s install option; on iPhone open Share → Add to Home Screen. Browser access also works. Availability depends on browser and HTTPS.</p></footer>
    </main>
    <nav className="bottom-nav" aria-label="Main navigation">{nav.map(({ id, label, Icon }) => <button key={id} onClick={() => setView(id)} aria-current={view === id ? "page" : undefined}><Icon size={20} /><span>{label}</span></button>)}</nav>
  </div>;
}
