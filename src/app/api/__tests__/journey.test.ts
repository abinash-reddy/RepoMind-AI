import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitBuckets } from "@/lib/rate-limit";
import { GitHubServiceError } from "@/lib/github/errors";

vi.mock("@/lib/agent/repomind-agent", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("@/lib/agent/repomind-agent")
  >();
  return {
    ...actual,
    runRepoMindAgent: vi.fn(),
  };
});

import { POST as analyzePost } from "@/app/api/analyze/route";
import { POST as askPost } from "@/app/api/ask/route";
import { runRepoMindAgent } from "@/lib/agent/repomind-agent";

const mockedRunAgent = vi.mocked(runRepoMindAgent);

describe("User journey API routes", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
    vi.clearAllMocks();
  });

  it("POST /api/analyze rejects invalid JSON, empty URL, and non-GitHub hosts", async () => {
    const badJson = await analyzePost(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        body: "{bad",
      })
    );
    expect(badJson.status).toBe(400);

    const emptyUrl = await analyzePost(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "   " }),
      })
    );
    expect(emptyUrl.status).toBe(400);

    const gitlabUrl = await analyzePost(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://gitlab.com/org/repo" }),
      })
    );
    expect(gitlabUrl.status).toBe(400);
  });

  it("POST /api/analyze returns live structured analysis for a valid GitHub URL", async () => {
    mockedRunAgent.mockResolvedValueOnce({
      stepsUsed: 3,
      filesReadCount: 1,
      report: {} as never,
      analysis: {
        id: "vercel/ai",
        isDemoSample: false,
        overview: {
          name: "ai",
          owner: "vercel",
          fullName: "vercel/ai",
          description: "AI Toolkit",
          url: "https://github.com/vercel/ai",
          stars: "14k",
          forks: "2k",
          defaultBranch: "main",
          license: "Apache-2.0",
          lastUpdatedSample: "AI Agent",
          topics: ["ai"],
        },
        techStack: {
          languages: [{ name: "TypeScript", percentage: 100, colorClass: "bg-indigo-500" }],
          configFiles: [],
          frameworks: [],
        },
        structure: [],
        architecture: {
          summary: "Modular monorepo.",
          pattern: "Monorepo",
          layers: [
            { id: "a", label: "Core", sublabel: "packages/ai", tone: "blue" },
            { id: "b", label: "UI", sublabel: "packages/react", tone: "lavender" },
          ],
          modules: [],
        },
        installation: {
          prerequisites: ["Node.js 18+"],
          installCommands: [{ title: "Install", command: "npm install ai" }],
          runCommands: [],
          evidenceNote: "package.json",
        },
        assistant: {
          suggestedQuestions: [],
          presets: [],
        },
        recommendations: [],
      },
    });

    const res = await analyzePost(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://github.com/vercel/ai" }),
      })
    );

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.overview.fullName).toBe("vercel/ai");
    expect(data.isDemoSample).toBe(false);
    expect(mockedRunAgent).toHaveBeenCalledWith("vercel", "ai", expect.any(Object));
  });

  it("POST /api/analyze propagates 404 from GitHub service safely", async () => {
    mockedRunAgent.mockRejectedValueOnce(
      new GitHubServiceError("NOT_FOUND", "Repository not found.", 404)
    );

    const res = await analyzePost(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://github.com/vercel/does-not-exist" }),
      })
    );

    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.error).toBe("Repository not found.");
  });

  it("POST /api/analyze enforces per-client rate limiting", async () => {
    mockedRunAgent.mockRejectedValue(
      new GitHubServiceError("NOT_FOUND", "Not found", 404)
    );

    for (let i = 0; i < 10; i++) {
      await analyzePost(
        new Request("http://localhost/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-real-ip": "10.0.0.5",
          },
          body: JSON.stringify({ url: "https://github.com/vercel/ai" }),
        })
      );
    }

    const blocked = await analyzePost(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-real-ip": "10.0.0.5",
        },
        body: JSON.stringify({ url: "https://github.com/vercel/ai" }),
      })
    );

    expect(blocked.status).toBe(429);
  });

  it("POST /api/ask validates question and repository URL", async () => {
    const emptyQ = await askPost(
      new Request("http://localhost/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: "https://github.com/vercel/ai",
          question: "   ",
        }),
      })
    );
    expect(emptyQ.status).toBe(400);

    const badUrl = await askPost(
      new Request("http://localhost/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: "https://example.com/a/b",
          question: "How does it work?",
        }),
      })
    );
    expect(badUrl.status).toBe(400);
  });
});
