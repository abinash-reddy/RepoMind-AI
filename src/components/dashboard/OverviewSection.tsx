"use client";

import {
  Download,
  ExternalLink,
  GitBranch,
  GitFork,
  Scale,
  Star,
  User,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { buildMarkdownReport } from "@/lib/export-markdown";
import type { RepositoryAnalysis } from "@/types/repository";

interface OverviewSectionProps {
  analysis: RepositoryAnalysis;
}

export function OverviewSection({ analysis }: OverviewSectionProps) {
  const { overview } = analysis;
  const { toast } = useToast();

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownReport(analysis);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${overview.owner}-${overview.name}-analysis.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    toast({
      title: "Report downloaded",
      description: `${overview.owner}-${overview.name}-analysis.md`,
    });
  };

  return (
    <section id="overview" className="scroll-mt-24">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="lavender">Repository Overview</Badge>
                <Badge variant="outline" className="font-mono text-xs">
                  {overview.lastUpdatedSample}
                </Badge>
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight text-[#0049B7]">
                <span className="text-[#526078] font-normal">
                  {overview.owner} /{" "}
                </span>
                {overview.name}
              </CardTitle>
              <p className="max-w-2xl text-sm leading-relaxed text-[#526078]">
                {overview.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadMarkdown}
                className="h-10 gap-1.5"
              >
                <Download className="h-3.5 w-3.5 text-[#FF1D58]" />
                <span>Download .md</span>
              </Button>

              <a
                href={overview.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#0049B7] px-4 text-xs font-medium text-white transition-colors hover:bg-[#003b96]"
              >
                <span>Open on GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5EAF2] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#526078]">
                <User className="h-3.5 w-3.5 text-[#0049B7]" />
                <span>Owner</span>
              </div>
              <p className="mt-1 font-mono text-sm font-semibold text-[#101828]">
                {overview.owner}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5EAF2] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#526078]">
                <GitBranch className="h-3.5 w-3.5 text-[#FF1D58]" />
                <span>Default Branch</span>
              </div>
              <p className="mt-1 font-mono text-sm font-semibold text-[#101828]">
                {overview.defaultBranch}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5EAF2] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#526078]">
                <Star className="h-3.5 w-3.5 text-[#F75990]" />
                <span>Stars</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-[#101828]">
                {overview.stars ?? (
                  <span className="font-normal text-[#526078]">
                    Unavailable
                  </span>
                )}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5EAF2] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#526078]">
                <GitFork className="h-3.5 w-3.5 text-[#00D0FF]" />
                <span>Forks</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-[#101828]">
                {overview.forks ?? (
                  <span className="font-normal text-slate-400">
                    Unavailable
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {overview.topics.map((topic) => (
                <Badge key={topic} variant="muted" className="font-mono">
                  #{topic}
                </Badge>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Scale className="h-3.5 w-3.5 text-slate-400" />
              <span>License: {overview.license}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
