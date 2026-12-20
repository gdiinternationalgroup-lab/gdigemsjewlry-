"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Crown, Gem, LockKeyhole } from "lucide-react";
import { convertGemWeight } from "@/lib/gem-weight";

const features = [
  ["Premium Global Industry Information", "Approved industry information and insights."],
  ["Global Events and Exhibitions", "Information and inquiries for approved exhibitions and events."],
  ["Global Gem Selling Opportunities", "Inquiries for possible selling or exhibition opportunities."],
  ["Global Travel Opportunities", "Information and inquiries about approved industry tours."],
  ["GDI Partnership Applications", "Applications subject to GDI review; no automatic partnership."],
  ["AI Gemstone Valuation Assistant", "A proposed assistant for preliminary, evidence-based guidance."],
  ["Personal Gemstone Collection", "A planned private collection for your gemstone records."],
  ["Manage Subscription", "A future place for billing, cancellation and receipts."],
] as const;
export type PremiumTarget = "events" | "partnership";
type EntitlementStatus = "checking" | "active" | "not_entitled" | "signed_out" | "unavailable";
export function PremiumMembership({ onBack, onSignIn, target, onGranted }: { onBack: () => void; onSignIn: () => void; target: PremiumTarget | null; onGranted: (target: PremiumTarget) => void }) {
  const [entitlement, setEntitlement] = useState<EntitlementStatus>("checking");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      setEntitlement("checking");
      try {
        const response = await fetch("/api/premium/entitlement", { cache: "no-store", signal: controller.signal });
        const result: unknown = await response.json();
        if (controller.signal.aborted) return;
        const status = typeof result === "object" && result !== null && "status" in result ? result.status : null;
        if (response.ok && status === "active") {
          setEntitlement("active");
          if (target) onGranted(target);
        } else if (response.ok && status === "not_entitled") setEntitlement("not_entitled");
        else if (response.status === 401 && status === "signed_out") setEntitlement("signed_out");
        else setEntitlement("unavailable");
      } catch { if (!controller.signal.aborted) setEntitlement("unavailable"); }
    }
    void check();
    return () => controller.abort();
  }, [attempt, target, onGranted]);
  const [selected, setSelected] = useState<string | null>(null);
  const [weight, setWeight] = useState("");
  const [unit, setUnit] = useState<"g" | "ct">("g");
  const converted = convertGemWeight(weight, unit);
  return <section className="premium-page"><button className="outline guide-back" onClick={onBack}>← Back</button>
    <div className="premium-hero"><div><Image className="premium-logo" src="/images/icon-192.png" width={70} height={70} alt="GDI Academy logo" /><p className="premium-kicker"><Crown size={16} /> MEMBERSHIP PREVIEW</p><h1>GDI Global<br />Premium Membership</h1><p>For students, traders, professionals and businesses. Course enrollment is not intended to be a requirement for membership.</p><strong className="premium-price">USD $1.00 <span>/ month, proposed</span></strong><p className="premium-fine">Intended as a recurring monthly subscription. Cancellation terms, taxes and payment provider are not yet confirmed. No payment is taken in this preview.</p><div className="premium-actions"><button className="glass-ruby" onClick={onSignIn} disabled={entitlement === "checking" || entitlement === "not_entitled" || entitlement === "active"}>Become a Premium Member</button><button className="glass-blue" onClick={() => setAttempt((value) => value + 1)} disabled={entitlement === "checking"}>Restore Existing Membership</button><button className="glass-muted" disabled>Secure checkout unavailable</button><button className="premium-free" onClick={onBack}>Continue with Free Membership</button></div><p className="premium-fine" role="status">{entitlement === "checking" ? "Checking membership status…" : entitlement === "active" ? "Active membership verified." : entitlement === "not_entitled" ? "No current premium entitlement was found. Upgrade or renewal is not yet available." : entitlement === "signed_out" ? "Sign in or create an account before checkout. Registration is not yet available in this preview." : "Membership status cannot be verified in this preview. Sign in or try again when the service is available."}</p><p className="premium-fine">Secure checkout is not connected. No payment can be made or membership activated here.</p></div><Gem className="premium-gem" aria-hidden="true" size={120} /></div>
    <p className="review-notice">Premium registration, payment, subscriptions, protected content, inquiries, collection and AI features are not connected. No membership or access is granted by this preview.</p>
    <div className="premium-grid">{features.map(([title, description]) => <button key={title} className="premium-card" onClick={() => setSelected(title)}><LockKeyhole size={19} /><strong>{title}</strong><span>{description}</span><small>Preview →</small></button>)}</div>
    {selected && <div className="panel premium-detail" role="region" aria-label={`${selected} preview`}><button className="outline" onClick={() => setSelected(null)}>Close preview</button><h2>{selected}</h2><p>This feature is not yet available. No information, request or payment is submitted.</p>{selected === "Global Events and Exhibitions" && <p>Membership will not guarantee admission, a booth or a booking. Any additional costs need separate disclosure.</p>}{selected === "Global Travel Opportunities" && <p>Membership does not include flights, accommodation, visas or reservations.</p>}{selected === "GDI Partnership Applications" && <p>Membership does not create official partnership status, contract rights or guaranteed opportunities.</p>}
      {selected === "AI Gemstone Valuation Assistant" && <><p>No AI analysis, upload or monetary valuation is available. Images alone cannot establish authenticity, origin, treatment or weight; professional verification is necessary.</p><div className="weight-tool"><h3>Weight conversion</h3><p>Enter a measured weight. One gram equals five carats; this calculator does not measure or appraise a gemstone.</p><label htmlFor="gem-weight">Measured weight</label><input id="gem-weight" type="text" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="e.g. 1.25" /><label htmlFor="gem-unit">Unit</label><select id="gem-unit" value={unit} onChange={(event) => setUnit(event.target.value as "g" | "ct")}><option value="g">grams</option><option value="ct">carats</option></select><p role="status">{converted ? `${converted} ${unit === "g" ? "carats" : "grams"}` : weight ? "Enter a positive number with up to six decimal places." : "Enter a measured weight to convert."}</p></div></>}
    </div>}
    <p className="premium-fine">Any future AI output would be preliminary, not authentication, certification, a guaranteed sale price or a professional appraisal. If reliable data is missing, no monetary estimate should be issued.</p>
  </section>;
}
