"use client";

import * as React from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { AnalysisDashboard } from "@/components/dashboard/AnalysisDashboard";
import { AgentActivityLoader } from "@/components/dashboard/AgentActivityLoader";
import { parseGitHubRepoInput } from "@/lib/github-url";
import type { RepositoryAnalysis } from "@/types/repository";

export default function HomePage() {
  const [inputUrl, setInputUrl] = React.useState("");
  const [analyzingUrl, setAnalyzingUrl] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [analysis, setAnalysis] = React.useState<RepositoryAnalysis | null>(
    null
  );
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleAnalyze = async (urlOverride?: string) => {
    const target = urlOverride ?? inputUrl;
    const { parsed, error: validationError } = parseGitHubRepoInput(target);

    if (validationError || !parsed) {
      setError(validationError);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setAnalyzingUrl(parsed.normalizedUrl);
    setIsLoading(true);
    setAnalysis(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: parsed.normalizedUrl }),
        signal: controller.signal,
      });

      let payload: RepositoryAnalysis | { error?: string } | null = null;
      try {
        payload = (await response.json()) as
          | RepositoryAnalysis
          | { error?: string };
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message =
          payload && "error" in payload && payload.error
            ? payload.error
            : `Failed to analyze repository (status ${response.status}).`;
        setError(message);
        setIsLoading(false);
        return;
      }

      if (!payload || !("overview" in payload) || !payload.overview) {
        setError(
          "The analysis service returned an empty or incomplete response. Please try again."
        );
        setIsLoading(false);
        return;
      }

      setAnalysis(payload);
      setIsLoading(false);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setError(
        "Network error while contacting the RepoMind analysis service. Please try again."
      );
      setIsLoading(false);
    }
  };

  const handleResetToHome = () => {
    abortRef.current?.abort();
    setIsLoading(false);
    setAnalysis(null);
    setAnalyzingUrl("");
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar
        activeRepoName={analysis?.overview.fullName}
        isLiveAnalysis={Boolean(analysis)}
        onResetToHome={analysis || isLoading ? handleResetToHome : undefined}
      />

      <main className="flex-1">
        {isLoading ? (
          <AgentActivityLoader repositoryUrl={analyzingUrl} />
        ) : analysis ? (
          <AnalysisDashboard analysis={analysis} />
        ) : (
          <>
            <HeroSection
              inputUrl={inputUrl}
              onInputChange={(val) => {
                setInputUrl(val);
                if (error) setError(null);
              }}
              onAnalyze={handleAnalyze}
              error={error}
              isLoading={isLoading}
            />
            <HowItWorksSection />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
