"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  FileCheck2,
  Globe2,
  Microscope,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { isSupabaseConfigured, type GemEvent } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";
import { FeedbackWall } from "@/components/FeedbackWall";

const SERVICES = [
  {
    icon: Microscope,
    title: "Gemmological Certifications",
    description:
      "Independent natural vs. synthetic identification, heat-treatment analysis, Raman/FTIR spectroscopy, and tamper-evident laboratory dossiers.",
  },
  {
    icon: FileCheck2,
    title: "Independent Valuations",
    description:
      "Accredited gemstone and fine jewellery appraisals for collectors, insurance portfolios, banking institutions, and international auctions.",
  },
  {
    icon: PackageCheck,
    title: "Bulk Purchasing & Rough Sourcing",
    description:
      "Curated parcel inspection, ethical mine-to-market rough and cut sapphire sourcing, and calibrated lot verification in Ratnapura and Colombo.",
  },
  {
    icon: Globe2,
    title: "Export Guidance & International Events",
    description:
      "End-to-end NGJA export compliance advisory, customs documentation support, and GDI delegations to Bangkok, Hong Kong, Geneva, and Tucson.",
  },
];

export default function ServiceHubPortalPage() {
  const [events, setEvents] = useState<GemEvent[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    clientName: "",
    email: "",
    serviceType: "certification",
    details: "",
  });

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true })
      .limit(4)
      .then(({ data }) => {
        if (data) setEvents(data);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.clientName.trim() || !form.email.trim()) return;
    setSubmitting(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createBrowserSupabaseClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("service_requests").insert({
            client_id: user.id,
            service_type: form.serviceType,
            notes: `${form.clientName} (${form.email}): ${form.details}`,
            status: "pending",
          });
        }
      }
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-20 py-14 sm:py-20">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Badge tone="sapphire">Platform 02 · Laboratory &amp; Trade</Badge>
            <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-[#0A1428] leading-tight">
              Gem &amp; Jewellery Service Hub
            </h1>
            <p className="max-w-2xl text-base sm:text-lg text-steel leading-relaxed">
              Certifications, valuations, bulk purchasing, export guidance and
              international gem trade events backed by GDI&apos;s analytical
              laboratories in Colombo and Ratnapura.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <a href="#book-service" className="btn-gem-blue">
                Request Laboratory Service
              </a>
              <Link href="/shop" className="btn-ghost">
                Explore 360° Gem Shop →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="gem-card p-3">
              <img
                src="/images/gem-spectroscopy-tech.jpg"
                alt="GDI Spectroscopy and Gem Testing Laboratory"
                className="w-full rounded-xl object-cover aspect-[16/11]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeader
          eyebrow="Accredited Services"
          title="Comprehensive Gemmological & Trade Solutions"
          description="Trusted by collectors, jewellers, exporters, and institutional buyers worldwide."
        />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="gem-card gem-card-interactive p-7 space-y-3"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sapphire/10 text-sapphire-deep">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-[#0A1428]">
                  {svc.title}
                </h3>
                <p className="text-sm leading-relaxed text-steel">
                  {svc.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upcoming International Events */}
      {events.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 lg:px-12">
          <SectionHeader
            eyebrow="Global Trade Calendar"
            title="International Exhibitions & Symposia"
            description="Join GDI delegations and laboratory verification desks at global gem shows."
          />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {events.map((ev) => (
              <div key={ev.id} className="gem-card p-6 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-sapphire">
                  <Calendar className="h-4 w-4" />
                  <span>{ev.date}</span>
                  <span>·</span>
                  <span>{ev.location}</span>
                </div>
                <h3 className="font-cinzel text-lg font-bold text-[#0A1428]">
                  {ev.title}
                </h3>
                <p className="text-sm text-steel">
                  Connect with GDI at this upcoming international gem trade event.
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Service Request Form */}
      <section id="book-service" className="mx-auto max-w-4xl px-6 lg:px-12">
        <div className="gem-card p-8 sm:p-10">
          <div className="mb-6 flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-sapphire" />
            <h2 className="font-cinzel text-2xl font-bold text-[#0A1428]">
              Book a Laboratory or Export Consultation
            </h2>
          </div>

          {submitted ? (
            <div className="space-y-4 py-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-sapphire/10 px-4 py-1.5 text-xs font-semibold text-sapphire-deep">
                <CheckCircle2 className="h-4 w-4" />
                Service Request Logged
              </div>
              <p className="text-sm text-steel leading-relaxed">
                Thank you, <strong>{form.clientName}</strong>. Our gemmological
                desk will contact you at <strong>{form.email}</strong> with
                submission instructions and appointment confirmation.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="btn-ghost !text-xs"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-nearblack mb-1.5">
                    Full Name / Company *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clientName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, clientName: e.target.value }))
                    }
                    placeholder="Your name or gem house"
                    className="w-full rounded-xl border border-ash-mid bg-white px-4 py-3 text-sm focus:border-sapphire focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-nearblack mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="client@example.com"
                    className="w-full rounded-xl border border-ash-mid bg-white px-4 py-3 text-sm focus:border-sapphire focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-nearblack mb-1.5">
                  Service Category
                </label>
                <select
                  value={form.serviceType}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, serviceType: e.target.value }))
                  }
                  className="w-full rounded-xl border border-ash-mid bg-white px-4 py-3 text-sm focus:border-sapphire focus:outline-none"
                >
                  <option value="certification">
                    Gemmological Certification &amp; Origin Report
                  </option>
                  <option value="valuation">
                    Independent Gemstone / Jewellery Valuation
                  </option>
                  <option value="bulk_purchasing">
                    Bulk Purchasing &amp; Parcel Inspection
                  </option>
                  <option value="export_guidance">
                    NGJA Export Guidance &amp; Trade Events
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-nearblack mb-1.5">
                  Specimen / Inquiry Details
                </label>
                <textarea
                  rows={3}
                  value={form.details}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, details: e.target.value }))
                  }
                  placeholder="Describe stone variety, approximate carat weight, or trade requirement..."
                  className="w-full rounded-xl border border-ash-mid bg-white px-4 py-3 text-sm focus:border-sapphire focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-gem-blue"
              >
                {submitting ? "Submitting..." : "Submit Service Request"}
              </button>
            </form>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <FeedbackWall initialPosts={[]} />
      </section>
    </div>
  );
}
