"use client";

import * as React from "react";
import {
  ArrowRight,
  AlertCircle,
  GitBranch,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { EXAMPLE_REPOSITORIES } from "@/lib/example-repositories";

interface HeroSectionProps {
  inputUrl: string;
  onInputChange: (value: string) => void;
  onAnalyze: (urlOverride?: string) => void;
  error: string | null;
  isLoading: boolean;
}

export function HeroSection({
  inputUrl,
  onInputChange,
  onAnalyze,
  error,
  isLoading,
}: HeroSectionProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-lavender-grid">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-violet-800 shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-violet-600" />
            <span>AI-Powered GitHub Repository Analyst</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Understand any GitHub repository{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
              in seconds.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Paste a GitHub repository URL to inspect its architecture,
            technology stack, folder structure, installation steps, and ask
            grounded technical questions—without reading thousands of lines
            blindly.
          </p>
        </div>

        {/* Large GitHub URL Input */}
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-10 max-w-3xl"
          noValidate
        >
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-lg shadow-indigo-500/5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="url"
                value={inputUrl}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder="https://github.com/vercel/ai"
                aria-label="GitHub repository URL"
                className="h-12 border-0 bg-transparent pl-10 pr-3 text-base shadow-none focus-visible:ring-0"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={isLoading}
              className="h-12 shrink-0 px-6 font-medium"
            >
              <span>{isLoading ? "Analyzing..." : "Analyze Repository"}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {error && (
            <Alert variant="destructive" className="mt-3">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              <div className="text-xs sm:text-sm">{error}</div>
            </Alert>
          )}
        </form>

        {/* Example Repositories */}
        <div id="examples" className="mx-auto mt-8 max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Try an example public repository
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
            {EXAMPLE_REPOSITORIES.map((repo) => (
              <button
                key={repo.fullName}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  onInputChange(repo.url);
                  onAnalyze(repo.url);
                }}
                className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs transition-all hover:border-violet-300 hover:bg-violet-50/60 hover:shadow-xs cursor-pointer disabled:opacity-50"
              >
                <GitBranch className="h-3.5 w-3.5 text-indigo-500 group-hover:text-violet-600" />
                <span className="font-mono font-medium text-slate-800 group-hover:text-violet-900">
                  {repo.url}
                </span>
                <Badge variant="lavender" className="hidden sm:inline-flex text-[10px] px-2 py-0">
                  {repo.tag}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
