"use client";

import * as React from "react";
import { ShieldCheck, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-repomind-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#E5EAF2] bg-white p-6 shadow-2xl shadow-[#101828]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0049B7] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="about-repomind-title"
                className="text-base font-semibold text-[#101828]"
              >
                About RepoMind AI
              </h2>
              <p className="text-xs text-[#526078]">
                Understand Any Codebase. Discover What&apos;s Inside.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#526078] hover:bg-[#F8FAFC] hover:text-[#101828] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#526078]">
          RepoMind AI is an AI-powered GitHub repository intelligence platform.
          It uses read-only GitHub REST APIs and a bounded Vercel AI SDK +
          Gemini agent to inspect repository structure, detect technologies,
          explain architecture, and answer developer questions with file
          citations.
        </p>

        <div className="mt-4 rounded-xl border border-[#00D0FF]/40 bg-[#00D0FF]/8 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#101828]">
            <ShieldCheck className="h-4 w-4 text-[#0049B7]" />
            <span>Security &amp; Grounding Guarantees</span>
          </div>
          <ul className="mt-2 space-y-1 text-xs text-slate-600 list-disc pl-4">
            <li>Read-only GitHub REST API access (never executes repo code).</li>
            <li>Repository files and READMEs are isolated as untrusted data.</li>
            <li>Strict URL validation, path traversal checks, and step limits.</li>
          </ul>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <Badge variant="blue">Next.js App Router</Badge>
          <Badge variant="pink">TypeScript</Badge>
          <Badge variant="cyan">Vercel AI SDK</Badge>
          <Badge variant="amber">Google Gemini</Badge>
          <Badge variant="outline">Tailwind CSS</Badge>
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={onClose}>
            Got it
          </Button>
        </div>
      </div>
    </div>
  );
}
