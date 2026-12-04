"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Job } from "@gdi/supabase";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { Badge, SectionHeader } from "@gdi/ui";

export default function MasterOsJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [country, setCountry] = useState("Switzerland");
  const [city, setCity] = useState("Geneva");
  const [salaryRange, setSalaryRange] = useState("USD 65,000 – 90,000 / yr");
  const [description, setDescription] = useState("");

  async function loadJobs() {
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });
    setJobs(data ?? []);
  }

  useEffect(() => {
    void loadJobs();
  }, []);

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createBrowserSupabaseClient();
    await supabase.from("jobs").insert({
      title: title.trim(),
      company: company.trim(),
      country: country.trim(),
      city: city.trim() || null,
      salary_range: salaryRange.trim(),
      employment_type: "Full-Time",
      description: description.trim() || null,
      is_active: true,
    });
    setTitle("");
    setCompany("");
    setDescription("");
    await loadJobs();
  }

  async function removeJob(id: string) {
    const supabase = createBrowserSupabaseClient();
    await supabase.from("jobs").delete().eq("id", id);
    await loadJobs();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Career Desk"
        title="Global Gemology Job Listings"
        description="Manage open international gemology & jewellery career listings and country salary ranges."
      />

      <form onSubmit={handleAdd} className="gem-card space-y-4 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Job Title"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company / Lab"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Country"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
          <input
            type="text"
            required
            value={salaryRange}
            onChange={(e) => setSalaryRange(e.target.value)}
            placeholder="Salary Range"
            className="rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
          />
        </div>

        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Role responsibilities…"
          className="w-full rounded-lg border border-ash-mid bg-white px-3.5 py-2.5 font-body text-xs text-nearblack focus:border-sapphire focus:outline-none"
        />

        <button type="submit" className="btn-gem-blue">
          <Plus className="h-4 w-4" /> Publish Job Listing
        </button>
      </form>

      <div className="space-y-3">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="gem-card flex items-center justify-between gap-3 p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <Badge tone="sapphire">{job.country}</Badge>
                <span className="font-body text-xs font-bold text-cherry">
                  {job.salary_range}
                </span>
              </div>
              <h3 className="mt-2 font-body text-sm font-semibold text-nearblack">
                {job.title} · {job.company}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => removeJob(job.id)}
              className="rounded-lg border border-cherry/30 bg-cherry/10 p-2 text-cherry hover:bg-cherry/20"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
