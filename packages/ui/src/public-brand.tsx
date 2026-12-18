import Image from "next/image";
import * as React from "react";

const OFFICIAL_NAME = "GDI International Academy of Gem and Jewellery";

/** Public-facing wordmark variant; the internal OS retains the shared default logo. */
export function GdiOfficialLogo({
  compact = false,
  lightText = false,
}: {
  compact?: boolean;
  lightText?: boolean;
}) {
  return (
    <div className="inline-flex min-w-0 items-center gap-2.5 select-none sm:gap-3.5">
      <Image
        src="/images/gdi-logo.webp"
        alt=""
        width={1254}
        height={1254}
        unoptimized
        priority
        decoding="async"
        className={`${
          compact ? "h-14 w-14" : "h-16 w-16 sm:h-[76px] sm:w-[76px]"
        } shrink-0 object-contain drop-shadow-[0_4px_10px_rgba(32,33,34,0.16)]`}
      />
      <span className="sr-only">{OFFICIAL_NAME}</span>
      <span className="flex min-w-0 flex-col leading-tight" aria-hidden="true">
        <span
          className={`block font-display text-sm font-extrabold tracking-[0.08em] ${
            lightText ? "text-white" : "text-cherry-deep"
          }`}
        >
          GDI
        </span>
        <span
          className={`mt-0.5 block max-w-[19rem] font-body text-[10px] font-semibold leading-[1.3] sm:text-[11px] ${
            lightText ? "text-white/85" : "text-nearblack"
          }`}
        >
          International Academy of Gem and Jewellery
        </span>
      </span>
    </div>
  );
}
