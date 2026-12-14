"use client";

import * as React from "react";
import {
  Activity,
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
import { AGENT_STAGE_DEFINITIONS } from "@/components/dashboard/AgentActivityLoader";
import { OverviewSection } from "@/components/dashboard/OverviewSection";
import { IntelligenceSection } from "@/components/dashboard/IntelligenceSection";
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
  { id: "intelligence", label: "Intelligence", icon: Activity },
  { id: "tech-stack", label: "Tech Stack", icon: Code2 },
  { id: "structure", label: "Folder Explorer", icon: FolderTree },
  { id: "architecture", label: "Architecture", icon: Network },
  { id: "installation", label: "Installation", icon: Terminal },
  { id: "recommendations", label: "Recommendations", icon: Lightbulb },
  { id: "assistant", label: "AI Assistant", icon: MessageSquareText },
] as const;

export function AnalysisDashboard({ analysis }: AnalysisDashboardProps) {
  const [activeSection, setActiveSection] = React.useState<string>("overview");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Backend-Confirmed Live Analysis Banner (Electric Cyan info indicator) */}
      <Alert variant="info" className="mb-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0049B7]" />
        <div className="text-xs sm:text-sm leading-relaxed">
          <span className="font-semibold text-[#101828]">
            Live GitHub &amp; AI Analysis:
          </span>{" "}
          Retrieved read-only metadata, language breakdown, and{" "}
          {analysis.treeTruncated
            ? `the first 250 of ${analysis.totalTreeEntries} tree entries`
            : "repository structure"}{" "}
          for{" "}
          <span className="font-mono font-semibold text-[#0049B7]">
            {analysis.overview.fullName}
          </span>
          . Repository files are treated as untrusted data.
        </div>
      </Alert>

      {/* Confirmed Completed Stages (Soft Yellow + Royal Blue highlights) */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5EAF2] bg-white px-4 py-2.5 shadow-2xs">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#526078] mr-1">
          Completed stages:
        </span>
        {AGENT_STAGE_DEFINITIONS.map((stage) => (
          <span
            key={stage.id}
            className="inline-flex items-center gap-1 rounded-full border border-[#101828]/10 bg-[#FFF685]/60 px-2.5 py-0.5 text-[11px] font-medium text-[#101828]"
          >
            <CheckCircle2 className="h-3 w-3 text-[#0049B7]" />
            <span>{stage.label}</span>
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
                  ? "border-[#FF1D58] bg-[#FF1D58] text-white"
                  : "border-[#E5EAF2] bg-white text-[#101828] hover:border-[#0049B7]"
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
          <div className="sticky top-24 space-y-1.5 rounded-2xl border border-[#E5EAF2] bg-white p-3 shadow-2xs">
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526078]">
              Workspace Sections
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
                      ? "bg-[#0049B7] text-white"
                      : "text-[#101828] hover:bg-[#F8FAFC] hover:text-[#0049B7]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-[#FFF685]" : "text-[#526078]"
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
          <OverviewSection analysis={analysis} />
          <IntelligenceSection analysis={analysis} />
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
          <RecommendationsSection recommendations={analysis.recommendations} />
          <AssistantSection key={analysis.id} repo={analysis} />
        </div>
      </div>
    </div>
  );
}
