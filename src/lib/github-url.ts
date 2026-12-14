export interface ParsedGitHubUrl {
  owner: string;
  repo: string;
  fullName: string;
  normalizedUrl: string;
}

const GITHUB_OWNER_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const GITHUB_REPO_REGEX = /^[a-zA-Z0-9._-]+$/;

/**
 * Safely parses and validates a public GitHub HTTPS repository URL.
 * Only accepts `https://github.com/<owner>/<repo>` (optional trailing `/` or `.git`).
 * Rejects Vercel URLs, other domains, malformed URLs, embedded credentials,
 * custom ports, query/hash fragments, and unsupported GitHub subpaths.
 */
export function parseGitHubRepoInput(rawInput: string): {
  parsed: ParsedGitHubUrl | null;
  error: string | null;
} {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      parsed: null,
      error:
        "Please enter a GitHub repository URL, such as https://github.com/vercel/ai.",
    };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return {
      parsed: null,
      error:
        "Please enter a valid HTTPS GitHub repository URL (e.g. https://github.com/vercel/ai).",
    };
  }

  if (url.protocol !== "https:") {
    return {
      parsed: null,
      error: "Only HTTPS GitHub URLs (https://github.com/...) are supported.",
    };
  }

  if (url.username || url.password) {
    return {
      parsed: null,
      error: "Repository URLs must not contain embedded credentials.",
    };
  }

  if (url.port) {
    return {
      parsed: null,
      error: "Custom ports are not allowed in GitHub repository URLs.",
    };
  }

  const host = url.hostname.toLowerCase();
  if (host !== "github.com" && host !== "www.github.com") {
    return {
      parsed: null,
      error:
        "Only public GitHub repository URLs (github.com) are accepted. Vercel, deployment, and other website URLs are not supported.",
    };
  }

  if (url.search || url.hash) {
    return {
      parsed: null,
      error:
        "Please enter the clean repository root URL without query parameters or hash fragments.",
    };
  }

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length !== 2) {
    return {
      parsed: null,
      error:
        "Unsupported GitHub path. Enter a repository root URL with owner and name (e.g. https://github.com/vercel/ai).",
    };
  }

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, "");

  if (
    !owner ||
    !repo ||
    owner === "." ||
    owner === ".." ||
    repo === "." ||
    repo === ".." ||
    !GITHUB_OWNER_REGEX.test(owner) ||
    !GITHUB_REPO_REGEX.test(repo)
  ) {
    return {
      parsed: null,
      error:
        "Invalid GitHub owner or repository name. Check the URL and try again.",
    };
  }

  return {
    parsed: {
      owner,
      repo,
      fullName: `${owner}/${repo}`,
      normalizedUrl: `https://github.com/${owner}/${repo}`,
    },
    error: null,
  };
}

/**
 * Validates a repository-relative file path to prevent path traversal or
 * malformed GitHub API requests.
 */
export function validateRepoFilePath(rawPath: string): string {
  const normalized = rawPath.trim().replace(/^\/+|\/+$/g, "");

  if (!normalized) {
    throw new Error("File path cannot be empty.");
  }

  if (
    normalized.includes("\0") ||
    normalized.includes("\\") ||
    normalized.includes("..")
  ) {
    throw new Error(
      "Invalid file path: path traversal or control characters are not allowed."
    );
  }

  const segments = normalized.split("/");
  if (segments.some((seg) => !seg || seg === "." || seg === "..")) {
    throw new Error("Invalid file path segment.");
  }

  return normalized;
}
