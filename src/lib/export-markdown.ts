import type { RepositoryAnalysis } from "@/types/repository";

/**
 * Formats a RepositoryAnalysis object into a clean, portable Markdown report.
 */
export function buildMarkdownReport(analysis: RepositoryAnalysis): string {
  const { overview, techStack, architecture, installation, recommendations } =
    analysis;

  const lines: string[] = [
    `# RepoMind AI Analysis: ${overview.fullName}`,
    "",
    `- **Repository:** ${overview.url}`,
    `- **Owner:** ${overview.owner}`,
    `- **Default Branch:** ${overview.defaultBranch}`,
    `- **License:** ${overview.license}`,
    ...(overview.stars ? [`- **Stars:** ${overview.stars}`] : []),
    ...(overview.forks ? [`- **Forks:** ${overview.forks}`] : []),
    "",
    "## Overview",
    overview.description,
    "",
    "## Technology Stack",
    "### Languages",
    ...techStack.languages.map((l) => `- ${l.name}: ${l.percentage}%`),
    "",
    "### Configuration Files",
    ...(techStack.configFiles.length > 0
      ? techStack.configFiles.map(
          (c) => `- \`${c.path}\` — ${c.purpose}`
        )
      : ["- None detected in indexed tree."]),
    "",
    "### Frameworks & Libraries",
    ...(techStack.frameworks.length > 0
      ? techStack.frameworks.map(
          (f) => `- **${f.name}** (${f.category}) — Evidence: \`${f.evidence}\``
        )
      : ["- None confirmed from retrieved manifests."]),
    "",
    "## Architecture",
    `**Pattern:** ${architecture.pattern}`,
    "",
    architecture.summary,
    "",
  ];

  if (architecture.observedFacts?.length) {
    lines.push("### Observed Facts");
    lines.push(...architecture.observedFacts.map((f) => `- ${f}`));
    lines.push("");
  }

  if (architecture.inferredInsights?.length) {
    lines.push("### Inferred Architecture");
    lines.push(...architecture.inferredInsights.map((i) => `- ${i}`));
    lines.push("");
  }

  lines.push("## Installation Guide");
  lines.push("### Prerequisites");
  lines.push(...installation.prerequisites.map((p) => `- ${p}`));
  lines.push("");
  lines.push("### Install Commands");
  lines.push(
    ...installation.installCommands.map(
      (c) => `- **${c.title}:** \`${c.command}\``
    )
  );
  lines.push("");
  lines.push("### Development & Run Commands");
  lines.push(
    ...installation.runCommands.map(
      (c) => `- **${c.title}:** \`${c.command}\``
    )
  );
  lines.push("");

  lines.push("## Recommendations");
  lines.push(
    ...recommendations.map(
      (r) =>
        `- **[${r.category} · ${r.priority}] ${r.title}**: ${r.description} (Basis: \`${r.evidence}\`)`
    )
  );

  if (analysis.evidenceLinks?.length) {
    lines.push("");
    lines.push("## Evidence Links");
    lines.push(
      ...analysis.evidenceLinks.map((e) => `- [${e.label}](${e.url})`)
    );
  }

  return lines.join("\n");
}
