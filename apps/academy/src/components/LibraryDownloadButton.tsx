"use client";

import { useState } from "react";
import { ExternalLink, FileText } from "lucide-react";
import { getLibraryStoragePath } from "@gdi/supabase/security";
import { createBrowserSupabaseClient } from "@gdi/supabase/client";
import { libraryStorageEnabled } from "@/lib/features";

export function LibraryDownloadButton({ fileRef }: { fileRef: string | null }) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!fileRef) return null;
  if (!libraryStorageEnabled) {
    return (
      <p role="status" className="text-xs text-steel">
        Downloads are temporarily paused while private storage access is verified.
      </p>
    );
  }

  const path = getLibraryStoragePath(fileRef);
  if (!path) {
    let external: URL;
    try {
      external = new URL(fileRef);
    } catch {
      return <span className="text-xs text-steel">Reference link unavailable.</span>;
    }
    if (external.protocol !== "https:") {
      return <span className="text-xs text-steel">Only secure HTTPS references are allowed.</span>;
    }
    return (
      <a href={external.toString()} target="_blank" rel="noopener noreferrer" className="btn-gem-blue">
        <FileText className="h-4 w-4" /><span>Open Reference Document</span><ExternalLink className="h-3.5 w-3.5" />
      </a>
    );
  }

  const safeStoragePath = path;

  async function createDownloadLink() {
    setBusy(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: signError } = await supabase.storage
        .from("library-content")
        .createSignedUrl(safeStoragePath, 120);
      if (signError || !data?.signedUrl) throw new Error("Permission or file check failed.");
      setSignedUrl(data.signedUrl);
    } catch {
      setError("This file is not available to your account, or its course access has not been assigned.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {signedUrl ? (
        <a href={signedUrl} target="_blank" rel="noopener noreferrer" className="btn-gem-blue">
          <FileText className="h-4 w-4" /><span>Open secure 2-minute link</span><ExternalLink className="h-3.5 w-3.5" />
        </a>
      ) : (
        <button type="button" disabled={busy} onClick={createDownloadLink} className="btn-gem-blue disabled:opacity-60">
          <FileText className="h-4 w-4" /><span>{busy ? "Checking access…" : "Prepare secure download"}</span>
        </button>
      )}
      {error ? <p role="alert" className="text-xs text-cherry">{error}</p> : null}
    </div>
  );
}
