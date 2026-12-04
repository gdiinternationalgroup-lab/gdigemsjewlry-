import * as React from "react";

export type BadgeTone =
  | "sapphire"
  | "cherry"
  | "ice"
  | "silver"
  | "emerald"
  | "gold"
  | "slate"
  | "rose";

const TONE_CLASSES: Record<BadgeTone, string> = {
  sapphire:
    "border-sapphire/30 bg-sapphire-crystal text-sapphire-deep font-semibold",
  cherry: "border-cherry/25 bg-cherry/10 text-cherry font-semibold",
  ice: "border-sapphire-ice/40 bg-sapphire-ice/15 text-sapphire-deep font-semibold",
  silver: "border-ash-mid bg-ash-light text-steel font-medium",
  emerald:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 font-semibold",
  // Legacy aliases mapped cleanly onto the official GDI palette
  gold: "border-cherry/25 bg-cherry/10 text-cherry font-semibold",
  slate: "border-ash-mid bg-ash-light text-steel font-medium",
  rose: "border-cherry/30 bg-cherry/10 text-cherry-deep font-semibold",
};

export function Badge({
  children,
  tone = "sapphire",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-body text-[11px] uppercase tracking-[0.08em] ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}

export function GdiLogo({
  compact = false,
  lightText = true,
}: {
  compact?: boolean;
  lightText?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Faceted Sapphire Gem + Cherry Red Orbital Ring + Silver Laurel Crest */}
      <svg
        width={compact ? 38 : 44}
        height={compact ? 38 : 44}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(91,184,255,0.35)]"
      >
        <defs>
          <linearGradient id="gdiGemTop" x1="10" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5BB8FF" />
            <stop offset="45%" stopColor="#1A6FD4" />
            <stop offset="100%" stopColor="#0D3E8A" />
          </linearGradient>
          <linearGradient id="gdiOrbit" x1="4" y1="28" x2="44" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF2A4A" />
            <stop offset="55%" stopColor="#C8102E" />
            <stop offset="100%" stopColor="#8B0000" />
          </linearGradient>
        </defs>
        {/* Silver outer globe arc */}
        <circle
          cx="24"
          cy="24"
          r="20"
          stroke="#A8B8CC"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        {/* Faceted Sapphire Gem */}
        <polygon
          points="24,7 36,16 32,35 24,41 16,35 12,16"
          fill="url(#gdiGemTop)"
          stroke="#5BB8FF"
          strokeOpacity="0.7"
          strokeWidth="1"
        />
        {/* Inner crown facets */}
        <polygon
          points="24,12 31,18 28,31 24,35 20,31 17,18"
          fill="#5BB8FF"
          fillOpacity="0.24"
        />
        <line x1="12" y1="16" x2="36" y2="16" stroke="#E8F4FF" strokeOpacity="0.45" strokeWidth="0.9" />
        <line x1="24" y1="7" x2="24" y2="41" stroke="#E8F4FF" strokeOpacity="0.35" strokeWidth="0.9" />
        {/* Cherry Red Orbital Ring */}
        <ellipse
          cx="24"
          cy="25"
          rx="21"
          ry="7.2"
          transform="rotate(-16 24 25)"
          stroke="url(#gdiOrbit)"
          strokeWidth="2.2"
        />
      </svg>

      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-lg font-black tracking-[0.12em] text-cherry sm:text-xl">
            GDI
          </span>
          <span
            className={`font-display text-sm font-bold tracking-[0.06em] sm:text-base ${
              lightText ? "text-white" : "text-nearblack"
            }`}
          >
            ACADEMY
          </span>
        </div>
        <span
          className={`block font-body text-[10px] font-medium uppercase tracking-[0.18em] ${
            lightText ? "text-silver" : "text-steel"
          }`}
        >
          Gem &amp; Jewellery · Sri Lanka
        </span>
      </div>
    </div>
  );
}

export function GemCard({
  children,
  interactive = false,
  className = "",
}: {
  children: React.ReactNode;
  interactive?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`gem-card ${interactive ? "gem-card-interactive" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  align?: "left" | "center";
  dark?: boolean;
}) {
  if (align === "center") {
    return (
      <div className="mx-auto max-w-3xl space-y-3 text-center">
        <p
          className={`font-body text-xs font-bold uppercase tracking-[0.2em] ${
            dark ? "text-sapphire-ice" : "text-sapphire"
          }`}
        >
          {eyebrow}
        </p>
        <h2
          className={`font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl ${
            dark ? "text-white" : "text-nearblack"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`font-body text-sm leading-relaxed sm:text-base ${
              dark ? "text-white/65" : "text-steel"
            }`}
          >
            {description}
          </p>
        ) : null}
        {action ? <div className="pt-2">{action}</div> : null}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-end ${
        dark ? "border-sapphire-ice/15" : "border-ash-mid"
      }`}
    >
      <div className="max-w-2xl space-y-2">
        <p
          className={`font-body text-xs font-bold uppercase tracking-[0.2em] ${
            dark ? "text-sapphire-ice" : "text-sapphire"
          }`}
        >
          {eyebrow}
        </p>
        <h2
          className={`font-display text-2xl font-bold leading-tight tracking-tight sm:text-4xl ${
            dark ? "text-white" : "text-nearblack"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`font-body text-sm leading-relaxed sm:text-base ${
              dark ? "text-white/65" : "text-steel"
            }`}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: string;
  sublabel?: string;
}) {
  return (
    <div className="gem-card p-5">
      <p className="font-body text-xs font-semibold uppercase tracking-[0.12em] text-steel">
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-black tracking-tight bg-gem-text bg-clip-text text-transparent sm:text-3xl">
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1 font-body text-xs font-medium text-nearblack/75">
          {sublabel}
        </p>
      ) : null}
    </div>
  );
}

export type EcosystemPlatformId =
  | "academy"
  | "service-hub"
  | "shop"
  | "master-os";

export function EcosystemBanner({
  activePlatform,
  supabaseConnected,
  projectName = "GDI Gem and Jewelry Academy",
}: {
  activePlatform: EcosystemPlatformId;
  supabaseConnected: boolean;
  projectName?: string;
}) {
  const platforms: Array<{
    id: EcosystemPlatformId;
    label: string;
    role: string;
  }> = [
    { id: "academy", label: "01 · Academy", role: "Courses & NVQ" },
    {
      id: "service-hub",
      label: "02 · Service Hub",
      role: "Certification & Trade",
    },
    { id: "shop", label: "03 · 360° VR Shop", role: "Fine Gems & Jewellery" },
    { id: "master-os", label: "04 · Master OS", role: "Unified Control" },
  ];

  return (
    <div className="border-b border-sapphire-ice/15 bg-navy font-body text-xs text-white/75">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold uppercase tracking-[0.18em] text-cherry-glow">
            GDI Ecosystem
          </span>
          <span className="hidden text-white/20 sm:inline">|</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {platforms.map((item) => {
              const isActive = item.id === activePlatform;
              return (
                <span
                  key={item.id}
                  title={item.role}
                  className={`rounded-md px-2.5 py-0.5 transition ${
                    isActive
                      ? "bg-sapphire/25 font-semibold text-sapphire-ice ring-1 ring-sapphire-ice/40"
                      : "text-white/55"
                  }`}
                >
                  {item.label}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              supabaseConnected
                ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                : "bg-sapphire-ice"
            }`}
          />
          <span className="text-white/70">
            Supabase:{" "}
            <strong className="font-semibold text-white">{projectName}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
