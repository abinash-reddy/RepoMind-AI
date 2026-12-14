import {
  Activity,
  BookOpenCheck,
  Cpu,
  FolderCheck,
  ShieldCheck,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RepositoryAnalysis } from "@/types/repository";

interface IntelligenceSectionProps {
  analysis: RepositoryAnalysis;
}

export function IntelligenceSection({ analysis }: IntelligenceSectionProps) {
  const hasReadme = analysis.readmeFound === true;
  const hasLicense =
    Boolean(analysis.overview.license) &&
    analysis.overview.license !== "Not specified";

  const docCoverageLabel =
    hasReadme && hasLicense
      ? "README + License"
      : hasReadme
      ? "README Only"
      : hasLicense
      ? "License Only"
      : "Missing README & License";

  const docBadgeVariant =
    hasReadme && hasLicense ? "default" : hasReadme ? "blue" : "amber";

  const totalEntries = analysis.totalTreeEntries ?? analysis.structure.length;
  const structureLabel =
    totalEntries === 0
      ? "Empty Repository"
      : analysis.treeTruncated
      ? `Partial (250 of ${totalEntries})`
      : `Complete (${totalEntries} entries)`;

  const langCount = analysis.techStack.languages.length;
  const configCount = analysis.techStack.configFiles.length;
  const frameworkCount = analysis.techStack.frameworks.length;

  const hasManifestEvidence = configCount > 0 || frameworkCount > 0;
  const confidenceLabel =
    hasReadme && totalEntries > 0 && hasManifestEvidence
      ? "High (README + Tree + Manifests)"
      : totalEntries > 0
      ? "Moderate (Tree + Metadata)"
      : "Limited (Empty or Sparse Repo)";

  const metrics = [
    {
      title: "Documentation Coverage",
      value: docCoverageLabel,
      detail: hasReadme
        ? "Root README retrieved and inspected."
        : "No README returned by GitHub API.",
      badge: docBadgeVariant,
      icon: BookOpenCheck,
      iconColor: "text-[#0049B7] bg-[#0049B7]/10",
    },
    {
      title: "Structure Completeness",
      value: structureLabel,
      detail: analysis.treeTruncated
        ? "Tree capped at 250 entries to bound context."
        : "All returned tree entries indexed.",
      badge: analysis.treeTruncated ? ("rose" as const) : ("cyan" as const),
      icon: FolderCheck,
      iconColor: "text-[#101828] bg-[#00D0FF]/20",
    },
    {
      title: "Technology Detection",
      value: `${langCount} Lang · ${configCount} Config · ${frameworkCount} Framework`,
      detail: "Counts derived strictly from GitHub API & manifest files.",
      badge: "pink" as const,
      icon: Cpu,
      iconColor: "text-[#FF1D58] bg-[#FF1D58]/10",
    },
    {
      title: "Analysis Confidence",
      value: confidenceLabel,
      detail: "Reflects observable artifact availability, not subjective quality.",
      badge: "amber" as const,
      icon: ShieldCheck,
      iconColor: "text-[#101828] bg-[#FFF685]",
    },
  ] as const;

  return (
    <section id="intelligence" className="scroll-mt-24">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0049B7]/10 text-[#0049B7]">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-[#0049B7]">
                Repository Intelligence
              </CardTitle>
              <CardDescription>
                Observable metrics calculated directly from retrieved GitHub
                artifacts
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.title}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${metric.iconColor}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <Badge variant={metric.badge} className="text-[10px]">
                        Observable
                      </Badge>
                    </div>
                    <p className="mt-3 text-xs font-medium text-slate-500">
                      {metric.title}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {metric.value}
                    </p>
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                    {metric.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
