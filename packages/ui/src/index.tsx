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
    "border-ash-mid bg-gradient-to-b from-white to-[#ECEFF4] text-sapphire-deep font-bold shadow-sm",
  cherry:
    "border-cherry/25 bg-gradient-to-b from-white to-[#FCEDEF] text-cherry font-bold shadow-sm",
  ice: "border-ash-mid bg-[#ECEFF4] text-nearblack font-bold",
  silver:
    "border-ash-mid bg-gradient-to-b from-white to-ash-light text-steel font-semibold",
  emerald:
    "border-emerald-500/35 bg-gradient-to-b from-white to-emerald-50 text-emerald-700 font-bold",
  gold: "border-cherry/25 bg-gradient-to-b from-white to-[#FCEDEF] text-cherry font-bold",
  slate:
    "border-ash-mid bg-gradient-to-b from-white to-ash-light text-steel font-semibold",
  rose: "border-cherry/35 bg-cherry/10 text-cherry-deep font-bold",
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-body text-[11px] uppercase tracking-[0.09em] ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}

export function GdiLogo({
  compact = false,
  lightText = false,
  variant = "horizontal",
}: {
  compact?: boolean;
  lightText?: boolean;
  variant?: "horizontal" | "emblem";
}) {
  if (variant === "emblem") {
    return (
      <div className="inline-flex flex-col items-center select-none">
        <img
          src="/images/gdi-logo.png"
          alt="GDI — International Academy of Gem and Jewellery"
          className={`${
            compact ? "h-28" : "h-40 sm:h-48"
          } w-auto object-contain drop-shadow-[0_12px_24px_rgba(13,62,138,0.22)]`}
        />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-3.5 select-none">
      {/* Full Authentic Transparent GDI Emblem */}
      <img
        src="/images/gdi-logo.png"
        alt="GDI — International Academy of Gem and Jewellery"
        className={`${
          compact ? "h-12" : "h-16 sm:h-[68px]"
        } w-auto shrink-0 object-contain drop-shadow-[0_6px_14px_rgba(21,25,34,0.2)]`}
      />

      <div className="flex flex-col items-center text-center leading-tight">
        <span
          className={`block font-display text-[9.5px] font-semibold uppercase tracking-[0.19em] sm:text-[10.5px] ${
            lightText ? "text-white/80" : "text-steel"
          }`}
        >
          International Academy of
        </span>
        <span
          className={`mt-0.5 block font-display text-[15px] font-extrabold tracking-[0.04em] sm:text-[17.5px] ${
            lightText ? "text-white" : "text-nearblack"
          }`}
        >
          GEM &amp; JEWELLERY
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
          className={`font-display text-[11px] font-bold uppercase tracking-[0.18em] ${
            dark ? "text-sapphire-ice" : "text-sapphire"
          }`}
        >
          {eyebrow}
        </p>
        <h2
          className={`font-display text-3xl font-bold leading-[1.16] tracking-[-0.02em] sm:text-[40px] ${
            dark ? "text-white" : "text-nearblack"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`font-body text-sm leading-relaxed sm:text-[16px] ${
              dark ? "text-white/85" : "text-steel"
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
        dark ? "border-white/20" : "border-sapphire/15"
      }`}
    >
      <div className="max-w-2xl space-y-2">
        <p
          className={`font-display text-[11px] font-bold uppercase tracking-[0.18em] ${
            dark ? "text-sapphire-ice" : "text-sapphire"
          }`}
        >
          {eyebrow}
        </p>
        <h2
          className={`font-display text-2xl font-bold leading-[1.16] tracking-[-0.02em] sm:text-[36px] ${
            dark ? "text-white" : "text-nearblack"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`font-body text-sm leading-relaxed sm:text-[15.5px] ${
              dark ? "text-white/85" : "text-steel"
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
    <div className="gem-card p-6">
      <p className="font-body text-xs font-bold uppercase tracking-[0.12em] text-steel">
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-black tracking-tight text-sapphire-deep sm:text-3xl">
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
  supabaseConfigured,
}: {
  activePlatform: EcosystemPlatformId;
  supabaseConfigured: boolean;
}) {
  const platforms: Array<{
    id: EcosystemPlatformId;
    label: string;
    role: string;
  }> = [
    { id: "academy", label: "01 · Academy", role: "Academy information" },
    {
      id: "service-hub",
      label: "02 · Service Hub Coming Soon",
      role: "Coming soon · no service requests or bookings",
    },
    { id: "shop", label: "03 · Online Store Coming Soon", role: "Coming soon · no sales" },
    { id: "master-os", label: "04 · Master OS", role: "Staff workspace" },
  ];

  return (
    <div className="border-b border-sapphire/15 bg-gradient-to-r from-[#E6F0FD] via-[#F2F7FD] to-[#E6F0FD] font-body text-xs text-nearblack">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-extrabold uppercase tracking-[0.16em] text-cherry">
            GDI Ecosystem
          </span>
          <span className="hidden text-sapphire/30 sm:inline">|</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {platforms.map((item) => {
              const isActive = item.id === activePlatform;
              return (
                <span
                  key={item.id}
                  title={item.role}
                  className={`rounded-full px-2.5 py-0.5 transition ${
                    isActive
                      ? "bg-sapphire text-white font-semibold shadow-sm"
                      : "text-steel"
                  }`}
                >
                  {item.label}
                </span>
              );
            })}
          </div>
        </div>

        <div role="group" aria-label="Supabase configuration" className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              supabaseConfigured ? "bg-sapphire" : "bg-steel"
            }`}
          />
          <span className="text-steel">
            Supabase configuration:{" "}
            <strong className="font-semibold text-sapphire-deep">
              {supabaseConfigured ? "present" : "not set"}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
