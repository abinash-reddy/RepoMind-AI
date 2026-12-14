import { Code2, ExternalLink, FileCog, Layers, Package } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RepositoryAnalysis } from "@/types/repository";

interface TechStackSectionProps {
  techStack: RepositoryAnalysis["techStack"];
  importantDependencies?: RepositoryAnalysis["importantDependencies"];
}

export function TechStackSection({
  techStack,
  importantDependencies,
}: TechStackSectionProps) {
  return (
    <section id="tech-stack" className="scroll-mt-24">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0049B7]/10 text-[#0049B7]">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-[#0049B7]">Technology Stack</CardTitle>
              <CardDescription>
                Languages, configuration files, and frameworks supported by
                repository evidence
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Languages Bar */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Programming Languages
            </h4>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              {techStack.languages.map((lang) => (
                <div
                  key={lang.name}
                  style={{ width: `${lang.percentage}%` }}
                  className={lang.colorClass}
                  title={`${lang.name}: ${lang.percentage}%`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              {techStack.languages.map((lang) => (
                <div
                  key={lang.name}
                  className="flex items-center gap-2 text-xs text-slate-700"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${lang.colorClass}`}
                  />
                  <span className="font-medium">{lang.name}</span>
                  <span className="font-mono text-slate-500">
                    {lang.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Detected Config Files */}
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#526078]">
                <FileCog className="h-3.5 w-3.5 text-[#FF1D58]" />
                <span>Detected Configuration Files</span>
              </div>
              <div className="space-y-2">
                {techStack.configFiles.length === 0 ? (
                  <p className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 text-xs text-slate-500">
                    No standard configuration files were detected in the indexed tree.
                  </p>
                ) : (
                  techStack.configFiles.map((cfg) => (
                    <div
                      key={cfg.path}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {cfg.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {cfg.purpose}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0 font-mono text-[11px]">
                        {cfg.path}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Frameworks & Libraries */}
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Layers className="h-3.5 w-3.5 text-blue-500" />
                <span>Frameworks & Libraries (Evidence-Backed)</span>
              </div>
              <div className="space-y-2">
                {techStack.frameworks.length === 0 ? (
                  <p className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 text-xs text-slate-500">
                    No frameworks were confirmed from retrieved manifest files.
                  </p>
                ) : (
                  techStack.frameworks.map((fw) => (
                    <div
                      key={fw.name}
                      className="rounded-xl border border-slate-200/80 bg-white p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {fw.name}
                        </span>
                        <Badge variant="blue">{fw.category}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Evidence:{" "}
                        <span className="font-mono text-slate-700">
                          {fw.evidence}
                        </span>
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Important Dependencies */}
          {importantDependencies && importantDependencies.length > 0 && (
            <div className="space-y-3 border-t border-[#E5EAF2] pt-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#526078]">
                <Package className="h-3.5 w-3.5 text-[#0049B7]" />
                <span>Important Dependencies</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {importantDependencies.map((dep) => (
                  <div
                    key={`${dep.name}-${dep.evidence}`}
                    className="flex flex-col justify-between rounded-xl border border-[#E5EAF2] bg-[#F8FAFC] p-3.5"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#101828]">
                        {dep.name}
                      </p>
                      <p className="mt-1 text-xs text-[#526078]">
                        {dep.purpose}
                      </p>
                    </div>
                    <a
                      href={dep.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-[#0049B7] hover:text-[#FF1D58]"
                    >
                      <span className="truncate">{dep.evidence}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
