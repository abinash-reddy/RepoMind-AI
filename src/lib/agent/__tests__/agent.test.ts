import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { AgentReportSchema } from "@/lib/agent/schemas";
import {
  AgentExecutionError,
  runRepoMindAgent,
} from "@/lib/agent/repomind-agent";
import { checkRateLimit, resetRateLimitBuckets } from "@/lib/rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it("allows requests within the window and blocks when exceeded", () => {
    const now = 1_000_000;
    expect(checkRateLimit("ip-1", 2, 60_000, now)).toEqual({
      allowed: true,
      remaining: 1,
      retryAfterSeconds: 0,
    });
    expect(checkRateLimit("ip-1", 2, 60_000, now + 1000)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });

    const blocked = checkRateLimit("ip-1", 2, 60_000, now + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(58);
  });
});

describe("AgentReportSchema & runRepoMindAgent guards", () => {
  const originalGeminiKey = process.env.GEMINI_API_KEY;
  const originalGoogleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  afterEach(() => {
    process.env.GEMINI_API_KEY = originalGeminiKey;
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = originalGoogleKey;
  });

  it("fails safely with 503 when GEMINI_API_KEY is not configured", async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    await expect(runRepoMindAgent("vercel", "ai")).rejects.toThrow(
      AgentExecutionError
    );
    await expect(runRepoMindAgent("vercel", "ai")).rejects.toMatchObject({
      status: 503,
    });
  });

  it("validates a complete structured AgentReportSchema payload", () => {
    const valid = AgentReportSchema.safeParse({
      projectPurpose: "TypeScript toolkit for building AI applications.",
      technologyStack: {
        configFiles: [
          {
            name: "package.json",
            purpose: "Workspace manifest",
            path: "package.json",
          },
        ],
        frameworks: [
          {
            name: "Next.js",
            category: "Web Framework",
            evidence: "examples/next-openai/package.json",
          },
        ],
      },
      mainFoldersAndFiles: [
        {
          path: "packages/ai",
          role: "Core AI SDK",
          githubUrl: "https://github.com/vercel/ai/tree/main/packages/ai",
        },
      ],
      architecture: {
        summary: "Monorepo separating core primitives from provider adapters.",
        pattern: "Layered Monorepo",
        observedFacts: ["Contains packages/ai and packages/provider."],
        inferredInsights: ["Core depends on provider interface contracts."],
        layers: [
          {
            id: "ui",
            label: "UI Hooks",
            sublabel: "packages/react",
            tone: "lavender",
          },
          {
            id: "core",
            label: "Core",
            sublabel: "packages/ai",
            tone: "blue",
          },
        ],
        modules: [
          {
            name: "Core",
            path: "packages/ai",
            role: "Streaming & generation",
            connections: ["packages/provider"],
          },
        ],
      },
      installation: {
        prerequisites: ["Node.js 18+"],
        installCommands: [{ title: "Install", command: "npm install ai" }],
        runCommands: [{ title: "Test", command: "pnpm test" }],
        evidenceNote: "Observed in package.json.",
      },
      importantDependencies: [
        {
          name: "zod",
          purpose: "Schema validation",
          evidence: "packages/ai/package.json",
          githubUrl:
            "https://github.com/vercel/ai/blob/main/packages/ai/package.json",
        },
      ],
      recommendations: [
        {
          id: "rec-1",
          category: "Documentation",
          priority: "Medium",
          title: "Add architecture diagram",
          description: "Document package relationships.",
          evidence: "Root README.md",
        },
      ],
      evidenceLinks: [
        {
          label: "package.json",
          path: "package.json",
          url: "https://github.com/vercel/ai/blob/main/package.json",
        },
      ],
    });

    expect(valid.success).toBe(true);
  });
});
