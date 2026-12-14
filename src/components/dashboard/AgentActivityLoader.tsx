"use client";

import * as React from "react";
import { CircleDashed, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export const AGENT_ACTIVITY_STAGES = [
  "Reading repository information",
  "Inspecting README",
  "Exploring project structure",
  "Identifying technologies",
  "Generating repository analysis",
] as const;

interface AgentActivityLoaderProps {
  repositoryUrl: string;
}

export function AgentActivityLoader({
  repositoryUrl,
}: AgentActivityLoaderProps) {
  const [activeStageIndex, setActiveStageIndex] = React.useState(0);

  // Cycles visual focus across stages while awaiting the backend response.
  // Never marks any stage as completed before the backend confirms completion.
  React.useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveStageIndex((prev) =>
        prev < AGENT_ACTIVITY_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 2400);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="space-y-2">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Card className="border-violet-200/80 bg-gradient-to-br from-white via-violet-50/40 to-blue-50/40">
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base">
                    Analyzing repository with RepoMind AI
                  </CardTitle>
                  <p className="font-mono text-xs text-slate-500 truncate max-w-md">
                    {repositoryUrl}
                  </p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Awaiting server response</span>
              </span>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {AGENT_ACTIVITY_STAGES.map((stage, idx) => {
                const isCurrent = idx === activeStageIndex;
                return (
                  <div
                    key={stage}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                      isCurrent
                        ? "border-violet-300 bg-white text-violet-950 shadow-2xs"
                        : "border-slate-200/80 bg-white/60 text-slate-500"
                    }`}
                  >
                    {isCurrent ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-violet-600" />
                    ) : (
                      <CircleDashed className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0">
                      <p className="font-medium leading-tight">{stage}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {isCurrent ? "In progress..." : "Pending confirmation"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <DashboardSkeleton />
    </div>
  );
}
