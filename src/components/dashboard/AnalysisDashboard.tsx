"use client";

import * as React from "react";
import {
  BookMarked,
  CheckCircle2,
  Code2,
  FolderTree,
  Info,
  Lightbulb,
  MessageSquareText,
  Network,
  Terminal,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { AGENT_ACTIVITY_STAGES } from "@/components/dashboard/AgentActivityLoader";
import { OverviewSection } from "@/components/dashboard/OverviewSection";
import { TechStackSection } from "@/components/dashboard/TechStackSection";
import { StructureSection } from "@/components/dashboard/StructureSection";
import { ArchitectureSection } from "@/components/dashboard/ArchitectureSection";
import { InstallationSection } from "@/components/dashboard/InstallationSection";
import { AssistantSection } from "@/components/dashboard/AssistantSection";
import { RecommendationsSection } from "@/components/dashboard/RecommendationsSection";
import type { RepositoryAnalysis } from "@/types/repository";

interface AnalysisDashboardProps {
  analysis: RepositoryAnalysis;
}

const SECTIONS = [
  { id: "overview", label: "Overview", icon: BookMarked },
  { id: "tech-stack", label: "Tech Stack", icon: Code2 },
  { id: "structure", label: "Structure", icon: FolderTree },
  { id: "architecture", label: "Architecture", icon: Network },
  { id: "installation", label: "Installation", icon: Terminal },
  { id: "assistant", label: "AI Assistant", icon: MessageSquareText },
  { id: "recommendations", label: "Recommendations", icon: Lightbulb },
] as const;

export function AnalysisDashboard({ analysis }: AnalysisDashboardProps) {
  const [activeSection, setActiveSection] = React.useState<string>("overview");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Backend-Confirmed Live Analysis Banner */}
      <Alert variant="info" className="mb-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <div className="text-xs sm:text-sm leading-relaxed">
          <span className="font-semibold">Live GitHub & AI Analysis:</span>{" "}
          Retrieved read-only metadata, language breakdown, and{" "}
          {analysis.treeTruncated
            ? `the first 250 of ${analysis.totalTreeEntries} tree entries`
            : "repository structure"}{" "}
          for{" "}
          <span className="font-mono font-semibold">
            {analysis.overview.fullName}
          </span>
          . Repository files are treated as untrusted data.
        </div>
      </Alert>

      {/* Confirmed Completed Stages (rendered only after backend 200 response) */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/50 px-4 py-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
          Completed stages:
        </span>
        {AGENT_ACTIVITY_STAGES.map((stage) => (
          <span
            key={stage}
            className="inline-flex items-center gap-1 rounded-full border border-indigo-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-indigo-800"
          >
            <CheckCircle2 className="h-3 w-3 text-indigo-600" />
            <span>{stage}</span>
          </span>
        ))}
      </div>

      {/* Mobile Section Navigation */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
        {SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={() => setActiveSection(sec.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "border-violet-300 bg-violet-50 text-violet-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{sec.label}</span>
            </a>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
        {/* Desktop Sticky Navigation */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-1.5 rounded-2xl border border-slate-200/80 bg-white p-3">
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Analysis Sections
            </p>
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={() => setActiveSection(sec.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-violet-50 text-violet-900 border border-violet-200/80"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-violet-600" : "text-slate-400"
                    }`}
                  />
                  <span>{sec.label}</span>
                </a>
              );
            })}
          </div>
        </aside>

        {/* Dashboard Content */}
        <div className="space-y-6 min-w-0">
          <OverviewSection overview={analysis.overview} />
          <TechStackSection
            techStack={analysis.techStack}
            importantDependencies={analysis.importantDependencies}
          />
          <StructureSection
            key={analysis.id}
            structure={analysis.structure}
            mainFoldersAndFiles={analysis.mainFoldersAndFiles}
          />
          <ArchitectureSection
            architecture={analysis.architecture}
            evidenceLinks={analysis.evidenceLinks}
          />
          <InstallationSection installation={analysis.installation} />
          <AssistantSection key={analysis.id} repo={analysis} />
          <RecommendationsSection recommendations={analysis.recommendations} />
        </div>
      </div>
    </div>
  );
}
