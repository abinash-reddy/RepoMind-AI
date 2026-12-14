"use client";

import * as React from "react";
import { AlertCircle, ArrowRight, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { GitHubIcon } from "@/components/shared/GitHubIcon";
import { HeroIllustration } from "@/components/landing/HeroIllustration";
import { useToast } from "@/components/ui/toast";
import { EXAMPLE_REPOSITORIES } from "@/lib/example-repositories";

interface HeroSectionProps {
  inputUrl: string;
  onInputChange: (value: string) => void;
  onAnalyze: (urlOverride?: string) => void;
  error: string | null;
  isLoading: boolean;
}

const EXAMPLE_CARD_THEMES = [
  {
    surface:
      "border-[#FF1D58]/25 bg-white hover:border-[#FF1D58] hover:shadow-[#FF1D58]/10",
    iconColor: "text-[#FF1D58]",
    badgeVariant: "pink" as const,
  },
  {
    surface:
      "border-[#00D0FF]/50 bg-white hover:border-[#00D0FF] hover:shadow-[#00D0FF]/15",
    iconColor: "text-[#0049B7]",
    badgeVariant: "cyan" as const,
  },
  {
    surface:
      "border-[#0049B7]/25 bg-white hover:border-[#0049B7] hover:shadow-[#0049B7]/10",
    iconColor: "text-[#F75990]",
    badgeVariant: "amber" as const,
  },
];

export function HeroSection({
  inputUrl,
  onInputChange,
  onAnalyze,
  error,
  isLoading,
}: HeroSectionProps) {
  const { toast } = useToast();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <section
      id="dashboard"
      className="relative overflow-hidden border-b border-[#E5EAF2] bg-repomind-hero"
    >
      {/* Subtle Electric Cyan & Soft Yellow decorative shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-8 hidden h-4 w-4 rounded-full bg-[#00D0FF]/55 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-14 left-1/3 hidden h-4 w-4 rounded-md bg-[#FFF685] border border-[#101828]/10 rotate-12 lg:block"
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left Column: Headline, Input, Examples */}
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E5EAF2] bg-white px-3.5 py-1.5 text-xs font-medium text-[#101828] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FF1D58]" />
              <span>Understand Any Codebase. Discover What&apos;s Inside.</span>
              <span className="h-2 w-2 rounded-full bg-[#00D0FF]" />
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[#101828] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Understand Any{" "}
              <span className="text-[#FF1D58]">GitHub Repository</span>{" "}
              <span className="text-[#0049B7]">in Seconds.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#526078] sm:text-lg">
              Your AI-powered repository analyst. Explore architecture, discover
              technologies and understand any public codebase without manually
              reading thousands of files.
            </p>

            {/* Visual GitHub URL Input Panel */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 max-w-2xl"
              noValidate
            >
              <div className="flex flex-col gap-2.5 rounded-2xl border border-[#0049B7]/30 bg-white p-2.5 shadow-lg shadow-[#101828]/6 sm:flex-row sm:items-center focus-within:border-[#0049B7] focus-within:ring-2 focus-within:ring-[#0049B7]/20 transition-all">
                <div className="relative flex flex-1 items-center">
                  <GitHubIcon className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#0049B7]" />
                  <Input
                    ref={inputRef}
                    type="url"
                    value={inputUrl}
                    onChange={(e) => onInputChange(e.target.value)}
                    placeholder="Paste your GitHub repository URL..."
                    aria-label="GitHub repository URL"
                    className="h-12 border-0 bg-transparent pl-10 pr-9 text-sm sm:text-base shadow-none focus-visible:ring-0"
                  />
                  {inputUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        onInputChange("");
                        inputRef.current?.focus();
                      }}
                      aria-label="Clear repository URL"
                      className="absolute right-2 rounded-lg p-1.5 text-[#526078] transition-colors hover:bg-[#F8FAFC] hover:text-[#101828] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isLoading}
                  className="group h-12 shrink-0 bg-[#FF1D58] px-6 font-semibold text-white hover:bg-[#e1164c]"
                >
                  <span>
                    {isLoading ? "Analyzing..." : "Analyze Repository"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
              </div>

              <p className="mt-2 px-1 text-xs text-[#526078]">
                Accepts public{" "}
                <span className="font-mono font-medium text-[#0049B7]">
                  https://github.com/owner/repo
                </span>{" "}
                URLs only.
              </p>

              {error && (
                <Alert variant="destructive" className="mt-3">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#FF1D58]" />
                  <div className="text-xs sm:text-sm">{error}</div>
                </Alert>
              )}
            </form>

            {/* Interactive Example Repositories (click-to-fill only) */}
            <div id="examples" className="mt-8 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#526078]">
                Example Repositories — Click to fill URL
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {EXAMPLE_REPOSITORIES.map((repo, index) => {
                  const theme =
                    EXAMPLE_CARD_THEMES[index % EXAMPLE_CARD_THEMES.length];
                  return (
                    <button
                      key={repo.fullName}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        onInputChange(repo.url);
                        toast({
                          title: `Filled ${repo.fullName}`,
                          description:
                            'Click "Analyze Repository" to start analysis.',
                          tone: "info",
                        });
                        inputRef.current?.focus();
                      }}
                      className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer disabled:opacity-50 ${theme.surface}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <GitHubIcon
                            className={`h-4 w-4 transition-transform group-hover:scale-110 ${theme.iconColor}`}
                          />
                          <Badge
                            variant={theme.badgeVariant}
                            className="text-[10px] px-2 py-0"
                          >
                            {repo.tag}
                          </Badge>
                        </div>
                        <p className="mt-2.5 font-mono text-xs font-semibold text-[#101828]">
                          {repo.fullName}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#526078]">
                          {repo.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Illustration */}
          <div className="hidden sm:block">
            <HeroIllustration />
          </div>
        </div>
      </div>
    </section>
  );
}
