import { GitHubServiceError } from "@/lib/github/errors";

const GITHUB_API_BASE = "https://api.github.com";
const DEFAULT_TIMEOUT_MS = 10_000;

export interface GitHubFetchOptions {
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Performs a read-only GET request to the official GitHub REST API.
 * Strictly constructs URLs against https://api.github.com to prevent SSRF,
 * never forwards credentials to the browser, and normalizes HTTP/network errors.
 */
export async function githubFetch<T>(
  apiPath: string,
  options: GitHubFetchOptions = {}
): Promise<T> {
  if (!apiPath.startsWith("/")) {
    throw new GitHubServiceError(
      "INVALID_INPUT",
      "GitHub API path must start with '/'.",
      400
    );
  }

  const url = `${GITHUB_API_BASE}${apiPath}`;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const fetchFn = options.fetchImpl ?? fetch;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "RepoMind-AI-Analyst",
  };

  // Optional server-side token for higher rate limits; never exposed to client
  const serverToken =
    typeof process !== "undefined" ? process.env.GITHUB_TOKEN : undefined;
  if (serverToken) {
    headers.Authorization = `Bearer ${serverToken}`;
  }

  let response: Response;
  try {
    response = await fetchFn(url, {
      method: "GET",
      headers,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof Error && err.name === "AbortError") {
      throw new GitHubServiceError(
        "TIMEOUT",
        `GitHub API request timed out after ${timeoutMs}ms.`,
        504
      );
    }
    throw new GitHubServiceError(
      "NETWORK_ERROR",
      "Unable to reach GitHub API due to a network error.",
      502
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.ok) {
    try {
      return (await response.json()) as T;
    } catch {
      throw new GitHubServiceError(
        "INVALID_RESPONSE",
        "GitHub API returned malformed JSON.",
        502
      );
    }
  }

  const retryAfterHeader = response.headers.get("retry-after");
  const retryAfterSeconds = retryAfterHeader
    ? Number.parseInt(retryAfterHeader, 10)
    : undefined;
  const rateLimitRemaining = response.headers.get("x-ratelimit-remaining");

  if (response.status === 404) {
    throw new GitHubServiceError(
      "NOT_FOUND",
      "Repository or requested resource was not found on GitHub (it may be private or deleted).",
      404
    );
  }

  if (response.status === 409) {
    throw new GitHubServiceError(
      "API_ERROR",
      "This GitHub repository is empty (it has no commits yet).",
      409
    );
  }

  if (response.status === 429) {
    throw new GitHubServiceError(
      "RATE_LIMITED",
      "GitHub API rate limit exceeded. Please wait before retrying.",
      429,
      Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined
    );
  }

  if (response.status === 403) {
    if (rateLimitRemaining === "0") {
      throw new GitHubServiceError(
        "RATE_LIMITED",
        "GitHub API rate limit reached for unauthenticated requests. Configure GITHUB_TOKEN on the server or try again later.",
        429,
        Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined
      );
    }
    throw new GitHubServiceError(
      "FORBIDDEN",
      "Access forbidden by GitHub API (repository may be private or restricted).",
      403
    );
  }

  throw new GitHubServiceError(
    "API_ERROR",
    `GitHub API responded with status ${response.status}.`,
    response.status
  );
}
