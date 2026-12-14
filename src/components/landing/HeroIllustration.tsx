import {
  BrainCircuit,
  Code2,
  FileCode2,
  FileText,
  FolderGit2,
  Network,
  Sparkles,
} from "lucide-react";
import { GitHubIcon } from "@/components/shared/GitHubIcon";

export function HeroIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-md lg:max-w-none"
    >
      {/* Subtle geometric shapes in Electric Cyan & Soft Yellow */}
      <div className="absolute -top-4 -right-4 h-10 w-10 rounded-2xl border border-[#00D0FF]/60 bg-[#00D0FF]/20 rotate-12" />
      <div className="absolute -bottom-4 -left-4 h-9 w-9 rounded-full border border-[#101828]/10 bg-[#FFF685]" />

      <div className="relative rounded-3xl border border-[#E5EAF2] bg-white p-5 shadow-xl shadow-[#101828]/8">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#E5EAF2] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF1D58]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F75990]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFF685] border border-[#101828]/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#00D0FF]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#0049B7]" />
          </div>
          <span className="rounded-full border border-[#F75990]/35 bg-[#F75990]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#c81e5a]">
            Agent Pipeline
          </span>
        </div>

        {/* Layer 1: Royal Blue GitHub Connection */}
        <div className="mt-4 flex flex-col items-center gap-2.5">
          <div className="flex w-full items-center justify-between rounded-2xl border border-[#0049B7]/25 bg-[#F8FAFC] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0049B7] text-white shadow-xs">
                <GitHubIcon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-mono text-xs font-semibold text-[#101828]">
                  github.com/owner/repo
                </p>
                <p className="text-[11px] text-[#526078]">
                  GitHub Connection
                </p>
              </div>
            </div>
            <span className="rounded-md border border-[#0049B7]/25 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0049B7]">
              REST API
            </span>
          </div>

          {/* Colorful SVG Connecting Lines */}
          <svg viewBox="0 0 320 28" className="h-7 w-full" fill="none">
            <path
              d="M160 0 V12"
              stroke="#0049B7"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <path d="M55 12 H265" stroke="#00D0FF" strokeWidth="2" />
            <path d="M55 12 V28" stroke="#00D0FF" strokeWidth="2" />
            <path d="M160 12 V28" stroke="#FF1D58" strokeWidth="2" />
            <path d="M265 12 V28" stroke="#0049B7" strokeWidth="2" />
          </svg>

          {/* Layer 2: Electric Cyan Retrieved Data Nodes */}
          <div className="grid w-full grid-cols-3 gap-2">
            <div className="rounded-xl border border-[#00D0FF]/50 bg-[#00D0FF]/12 p-2.5 text-center">
              <FolderGit2 className="mx-auto h-4 w-4 text-[#0049B7]" />
              <p className="mt-1 font-mono text-[11px] font-semibold text-[#101828]">
                src/
              </p>
              <p className="text-[10px] text-[#526078]">Tree</p>
            </div>
            <div className="rounded-xl border border-[#F75990]/35 bg-[#F75990]/10 p-2.5 text-center">
              <FileText className="mx-auto h-4 w-4 text-[#FF1D58]" />
              <p className="mt-1 font-mono text-[11px] font-semibold text-[#101828]">
                README.md
              </p>
              <p className="text-[10px] text-[#526078]">Docs</p>
            </div>
            <div className="rounded-xl border border-[#0049B7]/25 bg-[#F8FAFC] p-2.5 text-center">
              <FileCode2 className="mx-auto h-4 w-4 text-[#0049B7]" />
              <p className="mt-1 font-mono text-[11px] font-semibold text-[#101828]">
                package.json
              </p>
              <p className="text-[10px] text-[#526078]">Manifest</p>
            </div>
          </div>

          {/* Layer 3: Vibrant Pink AI Agent Intelligence */}
          <div className="my-1 flex w-full items-center justify-between rounded-2xl border border-[#FF1D58]/25 bg-[#FF1D58]/5 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF1D58] text-white shadow-md shadow-[#FF1D58]/25">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#101828]">
                  RepoMind AI Agent
                </p>
                <p className="text-[11px] font-medium text-[#FF1D58]">
                  Analyzing architecture &amp; stack
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#0049B7]/25 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-[#0049B7]">
                <Code2 className="h-3 w-3" />
                TS
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#00D0FF]/50 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-[#101828]">
                <Network className="h-3 w-3 text-[#0049B7]" />
                AST
              </span>
            </div>
          </div>

          {/* Layer 4: Soft Yellow Important Insights */}
          <div className="w-full rounded-2xl border border-[#E5EAF2] bg-white p-3.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#101828]">
                <Sparkles className="h-3.5 w-3.5 text-[#FF1D58]" />
                <span>Intelligence Report</span>
              </div>
              <span className="rounded-full border border-[#101828]/10 bg-[#FFF685] px-2.5 py-0.5 text-[10px] font-semibold text-[#101828]">
                Insights Ready
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-lg border border-[#E5EAF2] bg-[#F8FAFC] px-2.5 py-1.5">
                <p className="text-[#526078] text-[10px]">Stack</p>
                <p className="font-semibold text-[#0049B7]">Detected</p>
              </div>
              <div className="rounded-lg border border-[#F75990]/25 bg-[#F75990]/8 px-2.5 py-1.5">
                <p className="text-[#526078] text-[10px]">Modules</p>
                <p className="font-semibold text-[#FF1D58]">Mapped</p>
              </div>
              <div className="rounded-lg border border-[#101828]/10 bg-[#FFF685]/70 px-2.5 py-1.5">
                <p className="text-[#526078] text-[10px]">Q&amp;A</p>
                <p className="font-semibold text-[#101828]">Grounded</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
