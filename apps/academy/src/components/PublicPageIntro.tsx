import type { ReactNode } from "react";
import { Badge } from "@gdi/ui";

export function PublicPageIntro({
  eyebrow,
  title,
  summary,
  tone = "sapphire",
  children,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  tone?: "sapphire" | "cherry";
  children?: ReactNode;
}) {
  return (
    <header className="public-page-intro">
      <Badge tone={tone}>{eyebrow}</Badge>
      <h1>{title}</h1>
      <p>{summary}</p>
      {children ? <div className="public-page-intro__actions">{children}</div> : null}
    </header>
  );
}
