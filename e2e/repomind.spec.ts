import { expect, test, type Page } from "@playwright/test";
import type { RepositoryAnalysis } from "../src/types/repository";

function buildMockAnalysis(
  overrides: Partial<RepositoryAnalysis> = {}
): RepositoryAnalysis {
  return {
    id: "vercel/ai",
    isDemoSample: false,
    readmeFound: true,
    treeTruncated: false,
    totalTreeEntries: 42,
    overview: {
      name: "ai",
      owner: "vercel",
      fullName: "vercel/ai",
      description: "The AI Toolkit for TypeScript.",
      url: "https://github.com/vercel/ai",
      stars: "14k",
      forks: "2.2k",
      defaultBranch: "main",
      license: "Apache-2.0",
      lastUpdatedSample: "AI Agent · Dec 14, 2026",
      topics: ["typescript", "ai-sdk"],
    },
    techStack: {
      languages: [
        { name: "TypeScript", percentage: 90, colorClass: "bg-indigo-500" },
        { name: "JavaScript", percentage: 10, colorClass: "bg-blue-500" },
      ],
      configFiles: [
        {
          name: "package.json",
          purpose: "Root workspace manifest",
          path: "package.json",
        },
      ],
      frameworks: [
        {
          name: "Next.js",
          category: "React Framework",
          evidence: "examples/next-openai/package.json",
        },
      ],
    },
    structure: [
      {
        name: "packages",
        path: "packages",
        type: "dir",
        githubUrl: "https://github.com/vercel/ai/tree/main/packages",
        children: [
          {
            name: "ai",
            path: "packages/ai",
            type: "dir",
            githubUrl: "https://github.com/vercel/ai/tree/main/packages/ai",
          },
        ],
      },
      {
        name: "package.json",
        path: "package.json",
        type: "file",
        githubUrl: "https://github.com/vercel/ai/blob/main/package.json",
      },
    ],
    architecture: {
      summary: "Layered monorepo separating core SDK from provider adapters.",
      pattern: "Layered Monorepo",
      observedFacts: ["Contains packages/ai and package.json."],
      inferredInsights: ["Core streaming abstracts provider differences."],
      layers: [
        {
          id: "ui",
          label: "UI Hooks",
          sublabel: "packages/react",
          tone: "lavender",
        },
        {
          id: "core",
          label: "AI SDK Core",
          sublabel: "packages/ai",
          tone: "blue",
        },
      ],
      modules: [
        {
          name: "AI SDK Core",
          path: "packages/ai",
          role: "Text generation and streaming primitives.",
          connections: ["packages/provider"],
        },
      ],
    },
    installation: {
      prerequisites: ["Node.js 18+"],
      installCommands: [
        { title: "Install AI SDK", command: "npm install ai @ai-sdk/openai" },
      ],
      runCommands: [{ title: "Run tests", command: "pnpm test" }],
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
    mainFoldersAndFiles: [
      {
        path: "packages/ai",
        role: "Core SDK package",
        githubUrl: "https://github.com/vercel/ai/tree/main/packages/ai",
      },
    ],
    evidenceLinks: [
      {
        label: "package.json",
        path: "package.json",
        url: "https://github.com/vercel/ai/blob/main/package.json",
      },
    ],
    assistant: {
      suggestedQuestions: ["How are providers structured?"],
      presets: [
        {
          question: "What is the purpose and architecture of this repository?",
          answer: "It is a TypeScript AI SDK with a layered monorepo.",
          citations: [
            {
              label: "package.json",
              path: "package.json",
              url: "https://github.com/vercel/ai/blob/main/package.json",
            },
          ],
        },
      ],
    },
    recommendations: [
      {
        id: "rec-1",
        category: "Documentation",
        priority: "Medium",
        title: "Add architecture overview diagram",
        description: "Helps new contributors navigate packages.",
        evidence: "README.md",
      },
    ],
    ...overrides,
  };
}

async function submitRepoUrl(page: Page, url: string) {
  const input = page.getByLabel("GitHub repository URL");
  await input.fill(url);
  await page.getByRole("button", { name: /Analyze Repository/i }).click();
}

test.describe("RepoMind AI QA Suite", () => {
  test("1, 11, 12: Valid public repo, loading stages never prematurely complete, evidence links, copy command, and analyze another repo", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });

    await page.route("**/api/analyze", async (route) => {
      await responseGate;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(buildMockAnalysis()),
      });
    });

    await page.goto("/");
    await submitRepoUrl(page, "https://github.com/vercel/ai");

    // Loading state: verify stages appear and NONE of the server stages are marked completed before server responds
    await expect(
      page.getByText("RepoMind AI Agent Execution")
    ).toBeVisible();
    await expect(
      page.getByText("Fetching repository information")
    ).toBeVisible();
    await expect(page.getByText("Completed stages:")).toHaveCount(0);

    // Now allow the backend response to complete
    releaseResponse();

    // After backend responds: completed stages, intelligence, & all sections render
    await expect(page.getByText("Completed stages:")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Repository Intelligence" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Download \.md/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /vercel \/ ai/i })
    ).toBeVisible();

    // 11. Clickable GitHub evidence links point to actual repository
    const openGitHub = page.getByRole("link", { name: /Open on GitHub/i });
    await expect(openGitHub).toHaveAttribute(
      "href",
      "https://github.com/vercel/ai"
    );
    const depLink = page.getByRole("link", {
      name: /packages\/ai\/package\.json/i,
    });
    await expect(depLink).toHaveAttribute(
      "href",
      "https://github.com/vercel/ai/blob/main/packages/ai/package.json"
    );

    // 12. Copy installation command
    const copyBtn = page
      .getByRole("button", { name: /Copy/i })
      .first();
    await copyBtn.click();
    await expect(page.getByText("Copied").first()).toBeVisible();
    const clipboardText = await page.evaluate(() =>
      navigator.clipboard.readText()
    );
    expect(clipboardText).toBe("npm install ai @ai-sdk/openai");

    // Analyze another repository resets back to landing page
    await page.getByRole("button", { name: /Analyze another repo/i }).click();
    await expect(
      page.getByRole("heading", {
        name: /Understand any GitHub repository/i,
      })
    ).toBeVisible();
  });

  test("2: Invalid GitHub URL, Vercel URL, and unsupported GitHub path show friendly validation errors without calling backend", async ({
    page,
  }) => {
    let apiCalled = false;
    await page.route("**/api/analyze", async (route) => {
      apiCalled = true;
      await route.abort();
    });

    await page.goto("/");
    await submitRepoUrl(page, "https://my-app.vercel.app");

    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText(/Only public GitHub repository URLs/i);

    await submitRepoUrl(page, "https://github.com/vercel/ai/issues");
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText(/Unsupported GitHub path/i);

    expect(apiCalled).toBe(false);
  });

  test("2b: Clicking example repo fills input without auto-starting analysis", async ({
    page,
  }) => {
    let apiCalled = false;
    await page.route("**/api/analyze", async (route) => {
      apiCalled = true;
      await route.abort();
    });

    await page.goto("/");
    await page.getByRole("button", { name: /vercel\/ai/i }).click();
    await expect(page.getByLabel("GitHub repository URL")).toHaveValue(
      "https://github.com/vercel/ai"
    );
    expect(apiCalled).toBe(false);
  });

  test("3: Non-existent repository (404) displays friendly error", async ({
    page,
  }) => {
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({
          error:
            "Repository or requested resource was not found on GitHub (it may be private or deleted).",
        }),
      });
    });

    await page.goto("/");
    await submitRepoUrl(page, "https://github.com/vercel/non-existent-repo-xyz");

    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText(/not found on GitHub/i);
  });

  test("4: Repository without a README renders missing-info recommendation", async ({
    page,
  }) => {
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          buildMockAnalysis({
            readmeFound: false,
            recommendations: [
              {
                id: "rec-no-readme",
                category: "Missing Info",
                priority: "High",
                title: "Add a root README.md file",
                description: "No README was found in this repository.",
                evidence: "GET /readme returned 404",
              },
            ],
          })
        ),
      });
    });

    await page.goto("/");
    await submitRepoUrl(page, "https://github.com/vercel/ai");
    await expect(page.getByText("Add a root README.md file")).toBeVisible();
  });

  test("5: Large repository displays truncation notice", async ({ page }) => {
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          buildMockAnalysis({
            treeTruncated: true,
            totalTreeEntries: 1450,
          })
        ),
      });
    });

    await page.goto("/");
    await submitRepoUrl(page, "https://github.com/vercel/ai");
    await expect(
      page.getByText(/the first 250 of 1450 tree entries/i)
    ).toBeVisible();
  });

  test("6, 7, 8: Rate limit (429), timeout (504), and AI model failure (503) render safe error messages", async ({
    page,
  }) => {
    await page.goto("/");

    // 6. Rate limit
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({
          error: "Too many analysis requests. Please wait 45s before trying again.",
        }),
      });
    });
    await submitRepoUrl(page, "https://github.com/vercel/ai");
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText(/Too many analysis requests/i);

    // 7. Network timeout
    await page.unroute("**/api/analyze");
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 504,
        contentType: "application/json",
        body: JSON.stringify({
          error: "GitHub API request timed out after 10000ms.",
        }),
      });
    });
    await submitRepoUrl(page, "https://github.com/vercel/ai");
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText(/timed out/i);

    // 8. AI model failure
    await page.unroute("**/api/analyze");
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error:
            "AI analysis is not configured: GEMINI_API_KEY is missing on the server.",
        }),
      });
    });
    await submitRepoUrl(page, "https://github.com/vercel/ai");
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText(/AI analysis is not configured/i);
  });

  test("9: Follow-up questions query /api/ask and render citations", async ({
    page,
  }) => {
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(buildMockAnalysis()),
      });
    });

    await page.route("**/api/ask", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          answer:
            "Retrieved 1 relevant file(s) from vercel/ai: package.json defines workspace scripts.",
          citations: [
            {
              label: "package.json",
              path: "package.json",
              url: "https://github.com/vercel/ai/blob/main/package.json",
            },
          ],
        }),
      });
    });

    await page.goto("/");
    await submitRepoUrl(page, "https://github.com/vercel/ai");
    await expect(page.getByText("Completed stages:")).toBeVisible();

    const qInput = page.getByLabel(
      "Ask a follow-up question about this repository"
    );
    await qInput.fill("What scripts are in package.json?");
    await page.getByRole("button", { name: /^Ask$/i }).click();

    await expect(
      page.getByText(/package\.json defines workspace scripts/i)
    ).toBeVisible();
  });

  test("10: Mobile (375px) and desktop (1280px) layouts render cleanly without horizontal overflow", async ({
    page,
  }) => {
    await page.route("**/api/analyze", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(buildMockAnalysis()),
      });
    });

    // Mobile viewport
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await submitRepoUrl(page, "https://github.com/vercel/ai");
    await expect(page.getByText("Completed stages:")).toBeVisible();

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(mobileOverflow).toBe(false);

    // Desktop viewport
    await page.setViewportSize({ width: 1280, height: 800 });
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(desktopOverflow).toBe(false);
  });
});
