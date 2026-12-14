import { z } from "zod";

export const EvidenceLinkSchema = z.object({
  label: z.string().describe("Short label for the cited file or folder"),
  path: z.string().describe("Repository-relative path"),
  url: z.string().describe("Original GitHub URL for this file or folder"),
});

export const AgentReportSchema = z.object({
  projectPurpose: z
    .string()
    .describe(
      "Clear summary of the project's purpose grounded in retrieved README and repository files. Explicitly state if README or purpose details are missing."
    ),
  technologyStack: z.object({
    configFiles: z
      .array(
        z.object({
          name: z.string(),
          purpose: z.string(),
          path: z.string(),
        })
      )
      .describe("Configuration and manifest files observed in the repository"),
    frameworks: z
      .array(
        z.object({
          name: z.string(),
          category: z.string(),
          evidence: z
            .string()
            .describe("Exact file path or manifest key where this was observed"),
        })
      )
      .describe("Frameworks and libraries directly supported by observed evidence"),
  }),
  mainFoldersAndFiles: z
    .array(
      z.object({
        path: z.string(),
        role: z.string(),
        githubUrl: z.string(),
      })
    )
    .describe("Important folders and files with their roles and GitHub URLs"),
  architecture: z.object({
    summary: z.string().describe("High-level explanation of how the project is structured"),
    pattern: z.string().describe("Short architectural pattern name"),
    observedFacts: z
      .array(z.string())
      .describe("Directly observed structural facts from retrieved files and tree"),
    inferredInsights: z
      .array(z.string())
      .describe("Reasonable architectural inferences clearly separated from observed facts"),
    layers: z
      .array(
        z.object({
          id: z.string(),
          label: z.string(),
          sublabel: z.string(),
          tone: z.enum(["lavender", "blue", "purple"]),
        })
      )
      .min(2)
      .max(5),
    modules: z.array(
      z.object({
        name: z.string(),
        path: z.string(),
        role: z.string(),
        connections: z.array(z.string()),
      })
    ),
  }),
  installation: z.object({
    prerequisites: z.array(z.string()),
    installCommands: z.array(
      z.object({
        title: z.string(),
        command: z.string(),
        note: z.string().optional(),
      })
    ),
    runCommands: z.array(
      z.object({
        title: z.string(),
        command: z.string(),
      })
    ),
    evidenceNote: z
      .string()
      .describe("Which files support these commands, or explicit note if installation instructions are missing"),
  }),
  importantDependencies: z
    .array(
      z.object({
        name: z.string(),
        purpose: z.string(),
        evidence: z.string(),
        githubUrl: z.string(),
      })
    )
    .describe("Key dependencies observed in package.json, pyproject.toml, or similar manifests"),
  recommendations: z
    .array(
      z.object({
        id: z.string(),
        category: z.enum(["Documentation", "Maintainability", "Missing Info"]),
        priority: z.enum(["High", "Medium", "Low"]),
        title: z.string(),
        description: z.string(),
        evidence: z.string(),
      })
    )
    .describe("Potential improvements, documentation gaps, and missing project info"),
  evidenceLinks: z
    .array(EvidenceLinkSchema)
    .describe("Original GitHub URLs for files and directories supporting key claims"),
});

export type AgentReportOutput = z.infer<typeof AgentReportSchema>;
