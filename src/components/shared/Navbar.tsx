"use client";

import Link from "next/link";
import { Sparkles, ArrowLeft } from "lucide-react";
import { GitHubIcon } from "@/components/shared/GitHubIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  activeRepoName?: string;
  isLiveAnalysis?: boolean;
  onResetToHome?: () => void;
}

export function Navbar({
  activeRepoName,
  isLiveAnalysis,
  onResetToHome,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            onClick={(e) => {
              if (onResetToHome) {
                e.preventDefault();
                onResetToHome();
              }
            }}
            className="flex items-center gap-2.5 group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 text-white shadow-sm shadow-indigo-500/25 transition-transform group-hover:scale-105">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold tracking-tight text-slate-900">
                RepoMind
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                AI
              </span>
            </div>
          </Link>

          <Badge variant="lavender" className="hidden sm:inline-flex">
            {isLiveAnalysis ? "Live GitHub API" : "GitHub Analyst"}
          </Badge>
        </div>

        <nav className="flex items-center gap-2 sm:gap-5">
          {activeRepoName ? (
            <Button
              variant="outline"
              size="sm"
              onClick={onResetToHome}
              className="gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Analyze another repo</span>
            </Button>
          ) : (
            <>
              <a
                href="#how-it-works"
                className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-violet-700 sm:inline-block"
              >
                How it works
              </a>
              <a
                href="#examples"
                className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-violet-700 sm:inline-block"
              >
                Examples
              </a>
            </>
          )}

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-violet-200 hover:bg-violet-50/50 hover:text-violet-800"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
