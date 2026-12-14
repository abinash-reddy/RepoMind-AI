import { Sparkles, Layers } from "lucide-react";
import { GitHubIcon } from "@/components/shared/GitHubIcon";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-semibold text-slate-900">
              RepoMind AI
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-md">
            AI-powered GitHub repository analyst using read-only GitHub REST
            APIs and Gemini structured synthesis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-1.5 hover:text-violet-700 transition-colors"
          >
            <Layers className="h-3.5 w-3.5 text-violet-500" />
            <span>Architecture & Workflow</span>
          </a>
          <a
            href="https://github.com/vercel/ai"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-violet-700 transition-colors"
          >
            <GitHubIcon className="h-3.5 w-3.5 text-slate-500" />
            <span>Example: vercel/ai</span>
          </a>
          <span className="text-slate-400">
            Next.js · TypeScript · Tailwind · shadcn/ui
          </span>
        </div>
      </div>
    </footer>
  );
}
