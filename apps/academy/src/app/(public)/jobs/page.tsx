"use client";

import { useEffect, useState } from "react";
import { Briefcase, DollarSign, MapPin } from "lucide-react";
import { isSupabaseConfigured, type Job } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

const FALLBACK_JOBS: Job[] = [
  {
    id: "fallback-1",
    title: "Senior Colored Gemstone Grader & Origin Analyst",
    company: "Helvetia Gemological Lab",
    country: "Switzerland",
    city: "Geneva",
    salary_range: "USD 78,000 – 112,000 / yr",
    employment_type: "Full-Time",
    description:
      "Perform FTIR, UV-Vis-NIR, and inclusion photomicrography on unheated and heat-treated Ceylon, Burmese, and Madagascar corundum.",
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "fallback-2",
    title: "Rough Sapphire Buyer & Export Valuer",
    company: "Siam Serendib Gems Co.",
    country: "Thailand",
    city: "Bangkok",
    salary_range: "USD 42,000 – 72,000 / yr",
    employment_type: "Full-Time",
    description:
      "Source rough and preformed sapphires, estimate lapidary yield, and coordinate export parcels.",
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [country, setCountry] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setJobs(FALLBACK_JOBS);
      setLoading(false);
      return;
    }

    const supabase = createBrowserSupabaseClient();
    supabase
      .from("jobs")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setJobs(data && data.length > 0 ? data : FALLBACK_JOBS);
        setLoading(false);
      });
  }, []);

  const countries = [
    "All",
    ...Array.from(new Set(jobs.map((job) => job.country))),
  ];
  const filtered =
    country === "All" ? jobs : jobs.filter((job) => job.country === country);

  return (
    <div className="bg-ash-light py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-6 lg:px-12">
        <div className="space-y-3">
          <Badge tone="cherry">Global Gemology Careers</Badge>
          <SectionHeader
            eyebrow="Open Roles & Country Salary Benchmarks"
            title="Gem & Jewellery Career Board"
            description="Verified career opportunities for GDI graduates across Switzerland, Hong Kong, Thailand, UAE, and Sri Lanka."
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {countries.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCountry(c)}
              className={`rounded-lg px-4 py-2 font-body text-xs font-semibold transition ${
                country === c
                  ? "bg-gem-blue text-white shadow-gem-blue"
                  : "border border-ash-mid bg-white text-steel hover:border-sapphire/50 hover:text-sapphire-deep"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="gem-card p-10 text-center font-body text-sm text-steel">
            Loading global career openings…
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((job) => (
              <article
                key={job.id}
                className="gem-card gem-card-interactive flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="sapphire">{job.country}</Badge>
                    <span className="font-body text-xs font-medium text-steel">
                      {job.employment_type}
                    </span>
                  </div>
                  <h3 className="mt-4 font-body text-[19px] font-semibold text-nearblack">
                    {job.title}
                  </h3>
                  <p className="mt-1.5 flex items-center gap-2 font-body text-xs text-steel">
                    <Briefcase className="h-3.5 w-3.5 text-sapphire" />
                    <span className="font-medium text-nearblack">
                      {job.company}
                    </span>
                    {job.city ? (
                      <>
                        <span>·</span>
                        <MapPin className="h-3.5 w-3.5 text-cherry" />
                        <span>{job.city}</span>
                      </>
                    ) : null}
                  </p>
                  {job.description ? (
                    <p className="mt-3 font-body text-[15px] leading-relaxed text-steel">
                      {job.description}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-ash-light pt-4 font-body text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-cherry">
                    <DollarSign className="h-3.5 w-3.5" />
                    {job.salary_range}
                  </span>
                  <span className="font-medium text-steel">
                    GDI Career Desk Verified
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
