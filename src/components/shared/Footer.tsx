import { Layers, Sparkles } from "lucide-react";
import { GitHubIcon } from "@/components/shared/GitHubIcon";
import { Badge } from "@/components/ui/badge";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E5EAF2] bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* Branding */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0049B7] text-white shadow-xs">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-[#101828]">
                RepoMind AI
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#526078] max-w-xs">
              Understand Any Codebase. Discover What&apos;s Inside. AI-powered
              GitHub repository intelligence platform with read-only API
              analysis and evidence-grounded Q&amp;A.
            </p>
          </div>

          {/* About & Links */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#526078]">
              Project &amp; Navigation
            </p>
            <div className="flex flex-col gap-2 text-xs font-medium text-[#101828]">
              <a
                href="#how-it-works"
                className="inline-flex w-fit items-center gap-1.5 hover:text-[#FF1D58] transition-colors"
              >
                <Layers className="h-3.5 w-3.5 text-[#FF1D58]" />
                <span>How It Works</span>
              </a>
              <a
                href="#features"
                className="inline-flex w-fit items-center gap-1.5 hover:text-[#0049B7] transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#00D0FF]" />
                <span>Platform Features</span>
              </a>
              <a
                href="https://github.com/abinash-reddy/RepoMind-AI"
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center gap-1.5 hover:text-[#0049B7] transition-colors"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-[#0049B7]" />
                <span>GitHub Repository</span>
              </a>
            </div>
          </div>

          {/* Technology Stack */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#526078]">
              Built With
            </p>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="blue">Next.js App Router</Badge>
              <Badge variant="pink">TypeScript</Badge>
              <Badge variant="cyan">Vercel AI SDK</Badge>
              <Badge variant="amber">Google Gemini</Badge>
              <Badge variant="rose">Tailwind CSS</Badge>
              <Badge variant="outline">shadcn/ui</Badge>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
