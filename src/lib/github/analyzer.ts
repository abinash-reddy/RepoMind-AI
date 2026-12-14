import {
  getFileContent,
  getRepositoryInfo,
  getRepositoryLanguages,
  getRepositoryReadme,
  getRepositoryStructure,
} from "@/lib/github/service";
import type {
  GitHubReadmeResult,
  GitHubRepoInfo,
  GitHubStructureResult,
  GitHubTreeEntry,
} from "@/lib/github/types";
import type {
  ArchitectureLayer,
  ArchitectureModule,
  InstallStep,
  RecommendationItem,
  RepositoryAnalysis,
  TechFramework,
} from "@/types/repository";

const LANGUAGE_COLOR_PALETTE = [
  "bg-indigo-500",
  "bg-blue-500",
  "bg-violet-500",
  "bg-purple-400",
  "bg-sky-400",
];

const KNOWN_CONFIG_PURPOSES: Record<string, string> = {
  "package.json": "Node.js / JavaScript dependencies & scripts",
  "tsconfig.json": "TypeScript compiler configuration",
  "pnpm-workspace.yaml": "pnpm monorepo workspace configuration",
  "turbo.json": "Turborepo task pipeline configuration",
  "pyproject.toml": "Python project metadata, dependencies & tooling",
  "requirements.txt": "Python pip dependency list",
  "makefile": "Build, lint, and test automation targets",
  "dockerfile": "Container image build instructions",
  "docker-compose.yml": "Multi-container local orchestration",
  "cargo.toml": "Rust Cargo package manifest",
  "go.mod": "Go module definition and dependencies",
};

function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}

function detectConfigFiles(entries: GitHubTreeEntry[]) {
  const seen = new Set<string>();
  const configs: { name: string; purpose: string; path: string }[] = [];

  for (const entry of entries) {
    if (entry.type !== "file") continue;
    const lowerName = entry.name.toLowerCase();
    if (KNOWN_CONFIG_PURPOSES[lowerName] && !seen.has(entry.path)) {
      seen.add(entry.path);
      configs.push({
        name: entry.name,
        purpose: KNOWN_CONFIG_PURPOSES[lowerName],
        path: entry.path,
      });
      if (configs.length >= 6) break;
    }
  }

  return configs;
}

function detectFrameworksFromEvidence(
  entries: GitHubTreeEntry[],
  packageJsonRaw: string | null,
  pyprojectRaw: string | null
): TechFramework[] {
  const frameworks: TechFramework[] = [];
  const filePaths = new Set(entries.map((e) => e.path.toLowerCase()));

  if (packageJsonRaw) {
    try {
      const pkg = JSON.parse(packageJsonRaw) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      const allDeps = {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
      };

      const checks: Array<[string, string, string]> = [
        ["next", "Next.js", "React Framework"],
        ["react", "React", "UI Library"],
        ["tailwindcss", "Tailwind CSS", "Utility CSS"],
        ["typescript", "TypeScript", "Type System"],
        ["vitest", "Vitest", "Unit Testing"],
        ["zod", "Zod", "Schema Validation"],
        ["ai", "Vercel AI SDK", "AI Toolkit"],
      ];

      for (const [dep, label, category] of checks) {
        if (allDeps[dep]) {
          frameworks.push({
            name: label,
            category,
            evidence: `package.json (${dep})`,
          });
        }
      }
    } catch {
      // Ignore malformed package.json safely (treat as untrusted data)
    }
  }

  if (pyprojectRaw) {
    const lowerPy = pyprojectRaw.toLowerCase();
    const pyChecks: Array<[string, string, string]> = [
      ["pytest", "Pytest", "Testing"],
      ["pydantic", "Pydantic", "Data Validation"],
      ["fastapi", "FastAPI", "Web API"],
      ["langchain", "LangChain", "LLM Framework"],
      ["ruff", "Ruff", "Linter & Formatter"],
    ];
    for (const [dep, label, category] of pyChecks) {
      if (lowerPy.includes(dep)) {
        frameworks.push({
          name: label,
          category,
          evidence: `pyproject.toml (${dep})`,
        });
      }
    }
  }

  if (filePaths.has("turbo.json")) {
    frameworks.push({
      name: "Turborepo",
      category: "Monorepo Build",
      evidence: "turbo.json",
    });
  }

  return frameworks.slice(0, 6);
}

function buildInstallationFromEvidence(
  info: GitHubRepoInfo,
  entries: GitHubTreeEntry[],
  packageJsonRaw: string | null
) {
  const fileNames = new Set(entries.map((e) => e.name.toLowerCase()));
  const prerequisites: string[] = ["Git installed locally"];
  const installCommands: InstallStep[] = [
    {
      title: "Clone repository",
      command: `git clone ${info.htmlUrl}.git && cd ${info.name}`,
    },
  ];
  const runCommands: InstallStep[] = [];

  if (fileNames.has("package.json")) {
    prerequisites.push("Node.js (LTS recommended)");
    const pm = fileNames.has("pnpm-workspace.yaml") || fileNames.has("pnpm-lock.yaml")
      ? "pnpm"
      : fileNames.has("yarn.lock")
      ? "yarn"
      : "npm";
    installCommands.push({
      title: `Install dependencies (${pm})`,
      command: `${pm} install`,
      note: "Detected from root package.json",
    });

    if (packageJsonRaw) {
      try {
        const pkg = JSON.parse(packageJsonRaw) as {
          scripts?: Record<string, string>;
        };
        const scripts = pkg.scripts ?? {};
        for (const scriptName of ["dev", "build", "test", "lint"]) {
          if (scripts[scriptName]) {
            runCommands.push({
              title: `Run "${scriptName}" script`,
              command: `${pm === "npm" ? "npm run" : pm} ${scriptName}`,
            });
          }
        }
      } catch {
        // Ignore malformed JSON
      }
    }
  }

  if (fileNames.has("pyproject.toml") || fileNames.has("requirements.txt")) {
    prerequisites.push("Python 3.10+");
    if (fileNames.has("requirements.txt")) {
      installCommands.push({
        title: "Install Python requirements",
        command: "pip install -r requirements.txt",
        note: "Detected from requirements.txt",
      });
    } else {
      installCommands.push({
        title: "Install Python package",
        command: "pip install -e .",
        note: "Detected from pyproject.toml",
      });
    }
  }

  if (runCommands.length === 0) {
    runCommands.push({
      title: "Inspect README for project-specific commands",
      command: "cat README.md",
    });
  }

  return {
    prerequisites,
    installCommands,
    runCommands,
    evidenceNote:
      "Derived from detected repository manifests (package.json, pyproject.toml, lockfiles).",
  };
}

function buildArchitectureFromStructure(
  info: GitHubRepoInfo,
  structure: GitHubStructureResult
): {
  summary: string;
  pattern: string;
  layers: ArchitectureLayer[];
  modules: ArchitectureModule[];
} {
  const topDirs = structure.entries.filter(
    (e) => e.type === "dir" && !e.path.includes("/")
  );

  const hasPackages = topDirs.some((d) =>
    ["packages", "libs", "crates", "apps"].includes(d.name.toLowerCase())
  );

  const pattern = hasPackages
    ? "Modular / Multi-Package Repository"
    : "Standard Source & Config Layout";

  const summary = `${info.fullName} contains ${structure.returnedEntries}${
    structure.truncated ? "+" : ""
  } indexed entries on branch "${structure.branch}"${
    topDirs.length > 0
      ? `, organized around top-level directories: ${topDirs
          .slice(0, 5)
          .map((d) => d.name)
          .join(", ")}.`
      : "."
  }`;

  const layers: ArchitectureLayer[] = [
    {
      id: "entry",
      label: "Repository Root & Config",
      sublabel: "Manifests, README & build setup",
      tone: "lavender",
    },
    {
      id: "modules",
      label: hasPackages ? "Workspace Packages" : "Source Modules",
      sublabel:
        topDirs
          .slice(0, 3)
          .map((d) => `${d.name}/`)
          .join(", ") || "Root source files",
      tone: "blue",
    },
    {
      id: "docs-tests",
      label: "Tests & Documentation",
      sublabel: "Verification & usage guides",
      tone: "purple",
    },
  ];

  const modules: ArchitectureModule[] = topDirs.slice(0, 6).map((dir) => ({
    name: `${dir.name}/`,
    path: dir.path,
    role: `Top-level directory in ${info.fullName} (${
      structure.entries.filter((e) => e.path.startsWith(`${dir.path}/`)).length
    } indexed children).`,
    connections: [],
  }));

  return { summary, pattern, layers, modules };
}

function buildRecommendations(
  readme: GitHubReadmeResult,
  info: GitHubRepoInfo,
  structure: GitHubStructureResult
): RecommendationItem[] {
  const recs: RecommendationItem[] = [];

  if (!readme.found) {
    recs.push({
      id: "rec-missing-readme",
      category: "Missing Info",
      priority: "High",
      title: "Add a root README.md file",
      description:
        "No README was returned by GitHub's /readme endpoint. Adding one with setup and usage instructions improves onboarding.",
      evidence: "GET /readme returned 404",
    });
  } else if (readme.truncated) {
    recs.push({
      id: "rec-large-readme",
      category: "Documentation",
      priority: "Low",
      title: "Split very large README into docs/ guides",
      description:
        "The README exceeds 100 KB; moving detailed guides into a docs/ directory keeps the landing page scannable.",
      evidence: `${readme.path ?? "README"} (${readme.sizeBytes} bytes)`,
    });
  }

  if (!info.license) {
    recs.push({
      id: "rec-missing-license",
      category: "Missing Info",
      priority: "Medium",
      title: "Declare an explicit LICENSE file",
      description:
        "GitHub metadata did not report an SPDX license. Adding a LICENSE clarifies reuse permissions.",
      evidence: "Repository metadata license=null",
    });
  }

  if (structure.truncated) {
    recs.push({
      id: "rec-large-tree",
      category: "Maintainability",
      priority: "Low",
      title: "Large repository tree (truncated at 250 entries)",
      description:
        "This repository has more than 250 tree entries. Use targeted file search in the AI Assistant for deep inspection.",
      evidence: `${structure.totalEntriesInRepo} total entries in tree`,
    });
  }

  if (recs.length === 0) {
    recs.push({
      id: "rec-healthy-baseline",
      category: "Documentation",
      priority: "Low",
      title: "Core repository metadata is well-structured",
      description:
        "README, license, and directory structure are all present. Use the AI Assistant below to inspect specific modules.",
      evidence: `${readme.path ?? "README.md"}, ${info.license ?? "License"}`,
    });
  }

  return recs;
}

/**
 * Orchestrates read-only GitHub REST API calls to build a complete RepositoryAnalysis.
 */
export async function analyzePublicGitHubRepository(
  owner: string,
  repo: string
): Promise<RepositoryAnalysis> {
  const info = await getRepositoryInfo(owner, repo);

  const [readme, structure, languages] = await Promise.all([
    getRepositoryReadme(owner, repo),
    getRepositoryStructure(owner, repo, info.defaultBranch),
    getRepositoryLanguages(owner, repo),
  ]);

  // Fetch at most root package.json or pyproject.toml for evidence-backed stack/install detection
  const hasRootPkg = structure.entries.some(
    (e) => e.type === "file" && e.path === "package.json"
  );
  const hasRootPyproject = structure.entries.some(
    (e) => e.type === "file" && e.path === "pyproject.toml"
  );

  let packageJsonRaw: string | null = null;
  let pyprojectRaw: string | null = null;

  if (hasRootPkg) {
    try {
      const file = await getFileContent(
        owner,
        repo,
        "package.json",
        info.defaultBranch
      );
      packageJsonRaw = file.content;
    } catch {
      packageJsonRaw = null;
    }
  } else if (hasRootPyproject) {
    try {
      const file = await getFileContent(
        owner,
        repo,
        "pyproject.toml",
        info.defaultBranch
      );
      pyprojectRaw = file.content;
    } catch {
      pyprojectRaw = null;
    }
  }

  const mappedLanguages = languages.languages.slice(0, 5).map((lang, idx) => ({
    name: lang.name,
    percentage: lang.percentage,
    colorClass: LANGUAGE_COLOR_PALETTE[idx % LANGUAGE_COLOR_PALETTE.length],
  }));

  const configFiles = detectConfigFiles(structure.entries);
  const frameworks = detectFrameworksFromEvidence(
    structure.entries,
    packageJsonRaw,
    pyprojectRaw
  );
  const architecture = buildArchitectureFromStructure(info, structure);
  const installation = buildInstallationFromEvidence(
    info,
    structure.entries,
    packageJsonRaw
  );
  const recommendations = buildRecommendations(readme, info, structure);

  return {
    id: info.fullName,
    isDemoSample: false,
    readmeFound: readme.found,
    treeTruncated: structure.truncated,
    totalTreeEntries: structure.totalEntriesInRepo,
    overview: {
      name: info.name,
      owner: info.owner,
      fullName: info.fullName,
      description: info.description,
      url: info.htmlUrl,
      stars: formatCompactCount(info.stars),
      forks: formatCompactCount(info.forks),
      defaultBranch: info.defaultBranch,
      license: info.license ?? "Not specified",
      lastUpdatedSample: `Live · ${new Date(info.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`,
      topics: info.topics.slice(0, 6),
    },
    techStack: {
      languages:
        mappedLanguages.length > 0
          ? mappedLanguages
          : [
              {
                name: info.primaryLanguage ?? "Unknown",
                percentage: 100,
                colorClass: "bg-indigo-500",
              },
            ],
      configFiles,
      frameworks,
    },
    structure: structure.tree,
    architecture,
    installation,
    assistant: {
      suggestedQuestions: [
        "What does README.md say about this repository?",
        "How is the repository configured and built?",
        "Which top-level directories exist in this project?",
      ],
      presets: [
        {
          question: "What does README.md say about this repository?",
          answer: readme.found && readme.content
            ? `Retrieved from ${readme.path} (treated as untrusted repository text): ${readme.content
                .replace(/\s+/g, " ")
                .slice(0, 420)}${readme.content.length > 420 ? "..." : ""}`
            : `No README file was found in ${info.fullName}.`,
          citations: readme.htmlUrl
            ? [
                {
                  label: readme.path ?? "README.md",
                  path: readme.path ?? "README.md",
                  url: readme.htmlUrl,
                },
              ]
            : [{ label: info.fullName, path: "Root", url: info.htmlUrl }],
        },
      ],
    },
    recommendations,
  };
}
