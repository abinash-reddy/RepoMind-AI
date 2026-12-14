import {
  ExternalLink,
  GitBranch,
  GitFork,
  Scale,
  Star,
  User,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RepositoryAnalysis } from "@/types/repository";

interface OverviewSectionProps {
  overview: RepositoryAnalysis["overview"];
}

export function OverviewSection({ overview }: OverviewSectionProps) {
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
              <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
                <span className="text-slate-500 font-normal">
                  {overview.owner} /{" "}
                </span>
                {overview.name}
              </CardTitle>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                {overview.description}
              </p>
            </div>

            <a
              href={overview.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50/50 hover:text-violet-900"
            >
              <span>Open on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <User className="h-3.5 w-3.5 text-indigo-500" />
                <span>Owner</span>
              </div>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                {overview.owner}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <GitBranch className="h-3.5 w-3.5 text-violet-500" />
                <span>Default Branch</span>
              </div>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                {overview.defaultBranch}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Star className="h-3.5 w-3.5 text-blue-500" />
                <span>Stars</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {overview.stars ?? (
                  <span className="font-normal text-slate-400">
                    Not available in sample
                  </span>
                )}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <GitFork className="h-3.5 w-3.5 text-purple-500" />
                <span>Forks</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {overview.forks ?? (
                  <span className="font-normal text-slate-400">
                    Not available in sample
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
