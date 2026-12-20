import type { Metadata } from "next";
import Link from "next/link";
import { mobileAppOrigin } from "@/lib/mobile-app-url";
export const metadata: Metadata = { title: "GDI Mobile App installation", description: "Installation information for the GDI Mobile App." };
export default function MobileAppPage() {
  return <main className="public-page"><div className="public-page__inner"><p className="public-eyebrow">GDI MOBILE APP</p><h1>Take GDI with you</h1><p className="mt-4 max-w-3xl text-steel">Access depends on the availability of the approved Mobile App deployment. An app install is optional.</p>
    <div className="public-card-grid public-card-grid--three mt-8"><section className="public-info-card"><h2>Android</h2><p>Open the app in a supported browser. Use the browser menu’s Install app or Add to Home screen option when available, and follow the prompts.</p></section><section className="public-info-card"><h2>iPhone</h2><p>Open the app in Safari, tap Share, then select Add to Home Screen and confirm. Browser and device support can vary.</p></section><section className="public-info-card"><h2>Open in browser</h2><p>You can use the app in a compatible browser without installing it.</p>{mobileAppOrigin ? <a className="btn-jewel" href={mobileAppOrigin}>Open App in Browser</a> : <p role="status">The approved app address is not configured yet.</p>}</section></div>
    <p className="mt-8 text-sm text-steel">No signed Android APK is available for download. No app store listing is claimed.</p><Link href="/" className="public-text-link mt-6">← Back to GDI</Link></div></main>;
}
