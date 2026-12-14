import { describe, expect, it } from "vitest";
import { GitHubServiceError } from "@/lib/github/errors";
import {
  MAX_TREE_ENTRIES,
  decodeBase64Utf8,
  getFileContent,
  getRepositoryInfo,
  getRepositoryLanguages,
  getRepositoryReadme,
  getRepositoryStructure,
} from "@/lib/github/service";

function mockJsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

describe("decodeBase64Utf8", () => {
  it("decodes multiline GitHub base64 content into UTF-8", () => {
    const encoded = "SGVsbG8s\nIFJlcG9NaW5k\nIEFJIQ==";
    expect(decodeBase64Utf8(encoded)).toBe("Hello, RepoMind AI!");
  });
});

describe("GitHub service layer", () => {
  it("getRepositoryInfo returns structured metadata and preserves htmlUrl", async () => {
    const fetchImpl: typeof fetch = async () =>
      mockJsonResponse({
        name: "ai",
        full_name: "vercel/ai",
        description: "The AI Toolkit for TypeScript",
        html_url: "https://github.com/vercel/ai",
        default_branch: "main",
        stargazers_count: 14000,
        forks_count: 2200,
        open_issues_count: 42,
        topics: ["typescript", "ai"],
        language: "TypeScript",
        private: false,
        updated_at: "2026-01-10T00:00:00Z",
        owner: { login: "vercel" },
        license: { spdx_id: "Apache-2.0", name: "Apache License 2.0" },
      });

    const info = await getRepositoryInfo("vercel", "ai", { fetchImpl });
    expect(info.fullName).toBe("vercel/ai");
    expect(info.stars).toBe(14000);
    expect(info.forks).toBe(2200);
    expect(info.defaultBranch).toBe("main");
    expect(info.license).toBe("Apache-2.0");
    expect(info.htmlUrl).toBe("https://github.com/vercel/ai");
  });

  it("getRepositoryReadme decodes base64 README and handles 404 gracefully", async () => {
    const readmeText = "# RepoMind\nSample README";
    const base64 = Buffer.from(readmeText, "utf-8").toString("base64");

    const okFetch: typeof fetch = async () =>
      mockJsonResponse({
        type: "file",
        name: "README.md",
        path: "README.md",
        size: readmeText.length,
        html_url: "https://github.com/vercel/ai/blob/main/README.md",
        content: base64,
        encoding: "base64",
      });

    const found = await getRepositoryReadme("vercel", "ai", { fetchImpl: okFetch });
    expect(found.found).toBe(true);
    expect(found.content).toBe(readmeText);
    expect(found.htmlUrl).toBe("https://github.com/vercel/ai/blob/main/README.md");

    const notFoundFetch: typeof fetch = async () =>
      mockJsonResponse({ message: "Not Found" }, 404);

    const missing = await getRepositoryReadme("vercel", "ai", {
      fetchImpl: notFoundFetch,
    });
    expect(missing.found).toBe(false);
    expect(missing.content).toBeNull();
  });

  it("getRepositoryStructure limits entries to MAX_TREE_ENTRIES and builds nested tree", async () => {
    const manyEntries = Array.from({ length: MAX_TREE_ENTRIES + 25 }, (_, i) => ({
      path: `src/file-${i}.ts`,
      type: "blob",
      size: 120,
    }));

    const fetchImpl: typeof fetch = async () =>
      mockJsonResponse({
        sha: "abc123",
        truncated: false,
        tree: [{ path: "src", type: "tree" }, ...manyEntries],
      });

    const structure = await getRepositoryStructure("vercel", "ai", "main", {
      fetchImpl,
    });

    expect(structure.truncated).toBe(true);
    expect(structure.returnedEntries).toBe(MAX_TREE_ENTRIES);
    expect(structure.entries[0].githubUrl).toBe(
      "https://github.com/vercel/ai/tree/main/src"
    );
    expect(structure.tree[0].name).toBe("src");
    expect(structure.tree[0].children?.length).toBeGreaterThan(0);
  });

  it("getRepositoryLanguages calculates sorted percentages", async () => {
    const fetchImpl: typeof fetch = async () =>
      mockJsonResponse({ TypeScript: 8000, JavaScript: 2000 });

    const breakdown = await getRepositoryLanguages("vercel", "ai", { fetchImpl });
    expect(breakdown.totalBytes).toBe(10000);
    expect(breakdown.languages[0]).toEqual({
      name: "TypeScript",
      bytes: 8000,
      percentage: 80,
    });
  });

  it("getFileContent decodes file and enforces path & size limits", async () => {
    const content = '{"name":"ai"}';
    const fetchImpl: typeof fetch = async () =>
      mockJsonResponse({
        type: "file",
        name: "package.json",
        path: "package.json",
        size: content.length,
        html_url: "https://github.com/vercel/ai/blob/main/package.json",
        content: Buffer.from(content, "utf-8").toString("base64"),
        encoding: "base64",
      });

    const file = await getFileContent("vercel", "ai", "package.json", "main", {
      fetchImpl,
    });
    expect(file.content).toBe(content);
    expect(file.htmlUrl).toBe("https://github.com/vercel/ai/blob/main/package.json");

    await expect(
      getFileContent("vercel", "ai", "../etc/passwd", "main", { fetchImpl })
    ).rejects.toThrow(GitHubServiceError);

    const oversizedFetch: typeof fetch = async () =>
      mockJsonResponse({
        type: "file",
        name: "huge.bin",
        path: "huge.bin",
        size: 500_000,
        html_url: "https://github.com/vercel/ai/blob/main/huge.bin",
      });

    await expect(
      getFileContent("vercel", "ai", "huge.bin", "main", {
        fetchImpl: oversizedFetch,
      })
    ).rejects.toMatchObject({ code: "FILE_TOO_LARGE", status: 413 });
  });

  it("handles 404, 403 rate limit, 429, timeout, and network errors", async () => {
    await expect(
      getRepositoryInfo("vercel", "missing-repo", {
        fetchImpl: async () => mockJsonResponse({ message: "Not Found" }, 404),
      })
    ).rejects.toMatchObject({ code: "NOT_FOUND", status: 404 });

    await expect(
      getRepositoryInfo("vercel", "ai", {
        fetchImpl: async () =>
          mockJsonResponse({ message: "API rate limit exceeded" }, 403, {
            "x-ratelimit-remaining": "0",
          }),
      })
    ).rejects.toMatchObject({ code: "RATE_LIMITED", status: 429 });

    await expect(
      getRepositoryInfo("vercel", "ai", {
        fetchImpl: async () =>
          mockJsonResponse({ message: "Forbidden" }, 403, {
            "x-ratelimit-remaining": "10",
          }),
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN", status: 403 });

    await expect(
      getRepositoryInfo("vercel", "ai", {
        fetchImpl: async () =>
          mockJsonResponse({ message: "Too Many Requests" }, 429, {
            "retry-after": "60",
          }),
      })
    ).rejects.toMatchObject({
      code: "RATE_LIMITED",
      status: 429,
      retryAfterSeconds: 60,
    });

    await expect(
      getRepositoryInfo("vercel", "ai", {
        fetchImpl: async () => {
          const err = new Error("Aborted");
          err.name = "AbortError";
          throw err;
        },
      })
    ).rejects.toMatchObject({ code: "TIMEOUT", status: 504 });

    await expect(
      getRepositoryInfo("vercel", "ai", {
        fetchImpl: async () => {
          throw new TypeError("fetch failed");
        },
      })
    ).rejects.toMatchObject({ code: "NETWORK_ERROR", status: 502 });
  });
});
