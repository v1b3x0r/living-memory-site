"use client";

import { useState } from "react";
import { landing, type Language } from "../content/landing-copy";

export function CopyPrompt({ lang }: { lang: Language }) {
  const copy = landing[lang];
  const [status, setStatus] = useState<"copy" | "copied" | "manual">("copy");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(copy.prompt);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <>
      <button type="button" onClick={handleCopy} onBlur={() => setStatus("copy")} aria-live="polite">
        {status === "copied" ? copy.copied : copy.copy}
      </button>
      {status === "manual" && <span role="status">{copy.manual}</span>}
    </>
  );
}
