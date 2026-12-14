"use client";

import { CheckCircle2, CircleDashed, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import type { AgentStageId } from "@/lib/agent/repomind-agent";

export type StageStatus = "pending" | "active" | "completed";

export const AGENT_STAGE_DEFINITIONS: ReadonlyArray<{
  id: AgentStageId;
  label: string;
  toolName: string;
}> = [
  {
    id: "validate",
    label: "Validating GitHub URL",
    toolName: "parseGitHubRepoInput",
  },
  {
    id: "info",
    label: "Fetching repository information",
    toolName: "getRepositoryInfo",
  },
  {
    id: "readme",
    label: "Reading README",
    toolName: "getRepositoryReadme",
  },
  {
    id: "structure",
    label: "Exploring folder structure",
    toolName: "getRepositoryStructure",
  },
  {
    id: "technologies",
    label: "Detecting technologies",
    toolName: "getRepositoryLanguages",
  },
  {
    id: "architecture",
    label: "Analyzing architecture",
    toolName: "getFileContent",
  },
  {
    id: "report",
    label: "Generating final report",
    toolName: "gemini-2.5-flash",
  },
];

interface AgentActivityLoaderProps {
  repositoryUrl: string;
  stageStates: Record<AgentStageId, StageStatus>;
  stageMessages: Partial<Record<AgentStageId, string>>;
}

export function AgentActivityLoader({
  repositoryUrl,
  stageStates,
  stageMessages,
}: AgentActivityLoaderProps) {
  const completedCount = AGENT_STAGE_DEFINITIONS.filter(
    (s) => stageStates[s.id] === "completed"
  ).length;
  const progressPercent = Math.round(
    (completedCount / AGENT_STAGE_DEFINITIONS.length) * 100
  );

  return (
    <div className="space-y-2">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Card className="border-[#E5EAF2] bg-white">
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF1D58] text-white shadow-xs">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base text-[#101828]">
                    RepoMind AI Agent Execution
                  </CardTitle>
                  <p className="font-mono text-xs text-[#526078] truncate max-w-md">
                    {repositoryUrl}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="amber" className="font-mono">
                  {completedCount}/{AGENT_STAGE_DEFINITIONS.length} confirmed
                </Badge>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D0FF]/50 bg-[#00D0FF]/15 px-3 py-1 text-xs font-medium text-[#101828]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0049B7]" />
                  <span>Running</span>
                </span>
              </div>
            </div>

            {/* Progress Bar driven strictly by backend-confirmed stages */}
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F8FAFC] border border-[#E5EAF2]">
              <div
                className="h-full rounded-full bg-[#0049B7] transition-all duration-300"
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {AGENT_STAGE_DEFINITIONS.map((stage) => {
                const status = stageStates[stage.id] ?? "pending";
                const message = stageMessages[stage.id];

                return (
                  <div
                    key={stage.id}
                    className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                      status === "completed"
                        ? "border-[#101828]/15 bg-[#FFF685]/55 text-[#101828]"
                        : status === "active"
                        ? "border-[#FF1D58]/45 bg-white text-[#101828] shadow-2xs"
                        : "border-[#E5EAF2] bg-[#F8FAFC] text-[#526078]"
                    }`}
                  >
                    {status === "completed" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0049B7]" />
                    ) : status === "active" ? (
                      <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#FF1D58]" />
                    ) : (
                      <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-[#526078]/60" />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight">{stage.label}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500 truncate">
                        {stage.toolName}
                      </p>
                      {message && (
                        <p className="mt-1 text-[10px] text-slate-600 truncate">
                          {message}
                        </p>
                      )}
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
