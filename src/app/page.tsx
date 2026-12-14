"use client";

import * as React from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { AnalysisDashboard } from "@/components/dashboard/AnalysisDashboard";
import {
  AgentActivityLoader,
  type StageStatus,
} from "@/components/dashboard/AgentActivityLoader";
import { parseGitHubRepoInput } from "@/lib/github-url";
import type { AgentStageId } from "@/lib/agent/repomind-agent";
import type { RepositoryAnalysis } from "@/types/repository";

const INITIAL_STAGE_STATES: Record<AgentStageId, StageStatus> = {
  validate: "pending",
  info: "pending",
  readme: "pending",
  structure: "pending",
  technologies: "pending",
  architecture: "pending",
  report: "pending",
};

export default function HomePage() {
  const [inputUrl, setInputUrl] = React.useState("");
  const [analyzingUrl, setAnalyzingUrl] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [analysis, setAnalysis] = React.useState<RepositoryAnalysis | null>(
    null
  );
  const [stageStates, setStageStates] = React.useState<
    Record<AgentStageId, StageStatus>
  >(INITIAL_STAGE_STATES);
  const [stageMessages, setStageMessages] = React.useState<
    Partial<Record<AgentStageId, string>>
  >({});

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
    setStageStates({
      ...INITIAL_STAGE_STATES,
      validate: "completed",
      info: "active",
    });
    setStageMessages({
      validate: `Validated ${parsed.fullName}`,
    });
    setIsLoading(true);
    setAnalysis(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/x-ndjson, application/json",
        },
        body: JSON.stringify({ url: parsed.normalizedUrl }),
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") ?? "";

      if (
        response.ok &&
        contentType.includes("application/x-ndjson") &&
        response.body
      ) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let completedAnalysis: RepositoryAnalysis | null = null;
        let streamError: string | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;
            try {
              const event = JSON.parse(trimmedLine) as
                | {
                    type: "stage";
                    stageId: AgentStageId;
                    status: "active" | "completed";
                    message?: string;
                  }
                | { type: "complete"; analysis: RepositoryAnalysis }
                | { type: "error"; error: string };

              if (event.type === "stage") {
                setStageStates((prev) => ({
                  ...prev,
                  [event.stageId]: event.status,
                }));
                if (event.message) {
                  setStageMessages((prev) => ({
                    ...prev,
                    [event.stageId]: event.message,
                  }));
                }
              } else if (event.type === "complete") {
                completedAnalysis = event.analysis;
              } else if (event.type === "error") {
                streamError = event.error;
              }
            } catch {
              // Ignore malformed partial line
            }
          }
        }

        if (streamError) {
          setError(streamError);
          setIsLoading(false);
          return;
        }

        if (!completedAnalysis || !completedAnalysis.overview) {
          setError(
            "The analysis service completed without returning a valid report. Please try again."
          );
          setIsLoading(false);
          return;
        }

        setAnalysis(completedAnalysis);
        setIsLoading(false);
        return;
      }

      // Standard JSON fallback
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
    setStageStates(INITIAL_STAGE_STATES);
    setStageMessages({});
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#101828]">
      <Navbar
        activeRepoName={analysis?.overview.fullName}
        onResetToHome={analysis || isLoading ? handleResetToHome : undefined}
      />

      <main className="flex-1">
        {isLoading ? (
          <AgentActivityLoader
            repositoryUrl={analyzingUrl}
            stageStates={stageStates}
            stageMessages={stageMessages}
          />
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
            <FeaturesSection />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
