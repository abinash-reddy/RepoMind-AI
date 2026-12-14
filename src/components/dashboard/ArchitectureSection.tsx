"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowRight,
  Boxes,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Network,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RepositoryAnalysis } from "@/types/repository";

interface ArchitectureSectionProps {
  architecture: RepositoryAnalysis["architecture"];
  evidenceLinks?: RepositoryAnalysis["evidenceLinks"];
}

const TONE_STYLES = {
  lavender: "border-[#FF1D58]/30 bg-[#FF1D58]/6 text-[#101828]",
  blue: "border-[#0049B7]/30 bg-[#0049B7]/8 text-[#101828]",
  purple: "border-[#00D0FF]/55 bg-[#00D0FF]/12 text-[#101828]",
};

export function ArchitectureSection({
  architecture,
  evidenceLinks,
}: ArchitectureSectionProps) {
  const [showDetails, setShowDetails] = React.useState(true);

  return (
    <section id="architecture" className="scroll-mt-24">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0049B7]/10 text-[#0049B7]">
                <Network className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-[#0049B7]">
                  Architecture Visualizer
                </CardTitle>
                <CardDescription>
                  Inspected modules, supported relationships, and layered data
                  flow
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="cyan" className="w-fit">
                {architecture.pattern}
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowDetails((prev) => !prev)}
                className="h-8 gap-1 text-xs"
              >
                <span>{showDetails ? "Collapse" : "Expand"}</span>
                {showDetails ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <p className="text-sm leading-relaxed text-slate-700">
            {architecture.summary}
          </p>

          {showDetails && (
            <>

          {(architecture.observedFacts?.length ||
            architecture.inferredInsights?.length) && (
            <div className="grid gap-4 md:grid-cols-2">
              {architecture.observedFacts &&
                architecture.observedFacts.length > 0 && (
                  <div className="rounded-xl border border-[#0049B7]/25 bg-[#F8FAFC] p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0049B7]">
                      Observed Facts
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#101828] list-disc pl-4">
                      {architecture.observedFacts.map((fact, idx) => (
                        <li key={idx}>{fact}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {architecture.inferredInsights &&
                architecture.inferredInsights.length > 0 && (
                  <div className="rounded-xl border border-[#101828]/10 bg-[#FFF685]/45 p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#101828]">
                      Inferred Architecture
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#101828] list-disc pl-4">
                      {architecture.inferredInsights.map((insight, idx) => (
                        <li key={idx}>{insight}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          )}

          {/* Simple Architecture Diagram */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5">
            <div className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              High-Level Architecture Diagram
            </div>

            <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:justify-between">
              {architecture.layers.map((layer, index) => (
                <div
                  key={layer.id}
                  className="flex flex-1 flex-col items-center gap-3 lg:flex-row"
                >
                  <div
                    className={`w-full flex-1 rounded-xl border p-4 text-center shadow-2xs ${TONE_STYLES[layer.tone]}`}
                  >
                    <p className="text-sm font-semibold">{layer.label}</p>
                    <p className="mt-1 text-xs opacity-80">{layer.sublabel}</p>
                  </div>

                  {index < architecture.layers.length - 1 && (
                    <>
                      <ArrowDown className="h-4 w-4 shrink-0 text-slate-400 lg:hidden" />
                      <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-400 lg:block" />
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Important Modules */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#526078]">
              <Boxes className="h-3.5 w-3.5 text-[#FF1D58]" />
              <span>Important Modules</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {architecture.modules.map((mod) => (
                <div
                  key={mod.path}
                  className="flex flex-col justify-between rounded-xl border border-[#E5EAF2] bg-white p-4"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-[#101828]">
                      {mod.name}
                    </h4>
                    <p className="mt-0.5 font-mono text-xs text-[#0049B7]">
                      {mod.path}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#526078]">
                      {mod.role}
                    </p>
                  </div>

                  {mod.connections.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E5EAF2] pt-3">
                      {mod.connections.map((conn) => (
                        <Badge
                          key={conn}
                          variant="muted"
                          className="font-mono text-[10px]"
                        >
                          → {conn}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {evidenceLinks && evidenceLinks.length > 0 && (
            <div className="space-y-2 border-t border-[#E5EAF2] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#526078]">
                Supporting Repository Evidence
              </p>
              <div className="flex flex-wrap gap-2">
                {evidenceLinks.map((link) => (
                  <a
                    key={`${link.path}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#00D0FF]/50 bg-[#00D0FF]/10 px-2.5 py-1 font-mono text-xs text-[#101828] transition-colors hover:border-[#0049B7] hover:text-[#0049B7]"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3 w-3 text-[#0049B7]" />
                  </a>
                ))}
              </div>
            </div>
          )}
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
