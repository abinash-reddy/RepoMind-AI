import { describe, expect, it } from "vitest";
import { parseGitHubRepoInput, validateRepoFilePath } from "@/lib/github-url";

describe("parseGitHubRepoInput", () => {
  it("parses a standard HTTPS GitHub repository URL", () => {
    const result = parseGitHubRepoInput("https://github.com/vercel/ai");
    expect(result.error).toBeNull();
    expect(result.parsed).toEqual({
      owner: "vercel",
      repo: "ai",
      fullName: "vercel/ai",
      normalizedUrl: "https://github.com/vercel/ai",
    });
  });

  it("normalizes trailing slashes and .git suffix", () => {
    const result = parseGitHubRepoInput("https://www.github.com/langchain-ai/langgraph.git/");
    expect(result.error).toBeNull();
    expect(result.parsed).toEqual({
      owner: "langchain-ai",
      repo: "langgraph",
      fullName: "langchain-ai/langgraph",
      normalizedUrl: "https://github.com/langchain-ai/langgraph",
    });
  });

  it("rejects empty input", () => {
    const result = parseGitHubRepoInput("   ");
    expect(result.parsed).toBeNull();
    expect(result.error).toBeTruthy();
  });

  it("rejects non-HTTPS protocols to prevent insecure or SSRF schemes", () => {
    expect(parseGitHubRepoInput("http://github.com/vercel/ai").parsed).toBeNull();
    expect(parseGitHubRepoInput("ftp://github.com/vercel/ai").parsed).toBeNull();
    expect(parseGitHubRepoInput("javascript:alert(1)").parsed).toBeNull();
  });

  it("rejects unsupported hosts, Vercel URLs, and local addresses (SSRF protection)", () => {
    expect(parseGitHubRepoInput("https://gitlab.com/vercel/ai").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://my-app.vercel.app").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://vercel.com/templates/ai").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://127.0.0.1/vercel/ai").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://localhost/vercel/ai").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://evil.github.com.attacker.tld/a/b").parsed).toBeNull();
  });

  it("rejects embedded credentials and custom ports", () => {
    expect(parseGitHubRepoInput("https://user:pass@github.com/vercel/ai").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://github.com:8443/vercel/ai").parsed).toBeNull();
  });

  it("rejects URLs missing repository name, unsupported GitHub subpaths, or traversal segments", () => {
    expect(parseGitHubRepoInput("https://github.com/vercel").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://github.com/vercel/ai/issues").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://github.com/vercel/ai/blob/main/README.md").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://github.com/vercel/ai?tab=readme").parsed).toBeNull();
    expect(parseGitHubRepoInput("https://github.com/vercel/..").parsed).toBeNull();
  });
});

describe("validateRepoFilePath", () => {
  it("normalizes valid relative paths", () => {
    expect(validateRepoFilePath("/packages/ai/package.json/")).toBe(
      "packages/ai/package.json"
    );
  });

  it("rejects path traversal, backslashes, null bytes, and empty paths", () => {
    expect(() => validateRepoFilePath("../secret.txt")).toThrow();
    expect(() => validateRepoFilePath("src\\index.ts")).toThrow();
    expect(() => validateRepoFilePath("src/\0index.ts")).toThrow();
    expect(() => validateRepoFilePath("   ")).toThrow();
  });
});
