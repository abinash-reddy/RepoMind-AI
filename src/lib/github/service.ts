import { githubFetch, type GitHubFetchOptions } from "@/lib/github/client";
import { GitHubServiceError } from "@/lib/github/errors";
import type {
  GitHubFileContent,
  GitHubLanguageBreakdown,
  GitHubReadmeResult,
  GitHubRepoInfo,
  GitHubStructureResult,
  GitHubTreeEntry,
} from "@/lib/github/types";
import { validateRepoFilePath } from "@/lib/github-url";
import type { RepoTreeNode } from "@/types/repository";

export const MAX_TREE_ENTRIES = 250;
export const MAX_FILE_BYTES = 100 * 1024; // 100 KB per file
export const MAX_TOTAL_CONTEXT_BYTES = 200 * 1024; // 200 KB total retrieved context
export const MAX_RELEVANT_FILES = 4;

const OWNER_SEGMENT_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const REPO_SEGMENT_REGEX = /^[a-zA-Z0-9._-]+$/;

function assertValidOwnerAndRepo(owner: string, repo: string): void {
  if (
    !owner ||
    !repo ||
    owner === "." ||
    owner === ".." ||
    repo === "." ||
    repo === ".." ||
    !OWNER_SEGMENT_REGEX.test(owner) ||
    !REPO_SEGMENT_REGEX.test(repo)
  ) {
    throw new GitHubServiceError(
      "INVALID_INPUT",
      "Invalid GitHub repository owner or name.",
      400
    );
  }
}

/**
 * Decodes GitHub's base64-encoded file content into a UTF-8 string.
 * GitHub wraps base64 lines with `\n`, which must be stripped before decoding.
 */
export function decodeBase64Utf8(base64Content: string): string {
  const cleaned = base64Content.replace(/\s+/g, "");
  return Buffer.from(cleaned, "base64").toString("utf-8");
}

function truncateUtf8ToBytes(
  text: string,
  maxBytes: number
): { text: string; truncated: boolean } {
  const buf = Buffer.from(text, "utf-8");
  if (buf.byteLength <= maxBytes) {
    return { text, truncated: false };
  }
  return {
    text: buf.subarray(0, maxBytes).toString("utf-8"),
    truncated: true,
  };
}

interface RawGitHubRepoResponse {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  default_branch: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  topics?: string[];
  language: string | null;
  private: boolean;
  updated_at: string;
  owner: { login: string };
  license: { spdx_id?: string | null; name?: string | null } | null;
}

/**
 * 1. Fetches public repository metadata from GET /repos/{owner}/{repo}.
 */
export async function getRepositoryInfo(
  owner: string,
  repo: string,
  options?: GitHubFetchOptions
): Promise<GitHubRepoInfo> {
  assertValidOwnerAndRepo(owner, repo);

  const data = await githubFetch<RawGitHubRepoResponse>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    options
  );

  return {
    owner: data.owner.login,
    name: data.name,
    fullName: data.full_name,
    description: data.description ?? "No description provided.",
    htmlUrl: data.html_url,
    defaultBranch: data.default_branch || "main",
    stars: data.stargazers_count ?? 0,
    forks: data.forks_count ?? 0,
    openIssues: data.open_issues_count ?? 0,
    license: data.license?.spdx_id || data.license?.name || null,
    topics: Array.isArray(data.topics) ? data.topics : [],
    primaryLanguage: data.language ?? null,
    isPrivate: Boolean(data.private),
    updatedAt: data.updated_at,
  };
}

interface RawGitHubContentResponse {
  type: string;
  name: string;
  path: string;
  size: number;
  html_url: string;
  content?: string;
  encoding?: string;
}

/**
 * 2. Fetches and decodes the repository README from GET /repos/{owner}/{repo}/readme.
 * Gracefully returns `{ found: false }` when a repository has no README (404).
 */
export async function getRepositoryReadme(
  owner: string,
  repo: string,
  options?: GitHubFetchOptions
): Promise<GitHubReadmeResult> {
  assertValidOwnerAndRepo(owner, repo);

  try {
    const data = await githubFetch<RawGitHubContentResponse>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
      options
    );

    if (!data.content || data.encoding !== "base64") {
      return {
        found: true,
        path: data.path,
        htmlUrl: data.html_url,
        content: null,
        sizeBytes: data.size ?? 0,
        truncated: false,
      };
    }

    const decoded = decodeBase64Utf8(data.content);
    const { text, truncated } = truncateUtf8ToBytes(decoded, MAX_FILE_BYTES);

    return {
      found: true,
      path: data.path,
      htmlUrl: data.html_url,
      content: text,
      sizeBytes: data.size ?? Buffer.byteLength(decoded, "utf-8"),
      truncated,
    };
  } catch (err) {
    if (err instanceof GitHubServiceError && err.code === "NOT_FOUND") {
      return {
        found: false,
        path: null,
        htmlUrl: null,
        content: null,
        sizeBytes: 0,
        truncated: false,
      };
    }
    throw err;
  }
}

interface RawGitHubTreeResponse {
  sha: string;
  truncated?: boolean;
  tree: Array<{
    path: string;
    type: "blob" | "tree" | string;
    size?: number;
  }>;
}

function buildNestedTree(entries: GitHubTreeEntry[]): RepoTreeNode[] {
  const roots: RepoTreeNode[] = [];
  const nodeMap = new Map<string, RepoTreeNode>();

  // Sort directories before files and alphabetically within each level
  const sorted = [...entries].sort((a, b) => {
    if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
    return a.path.localeCompare(b.path);
  });

  for (const entry of sorted) {
    const node: RepoTreeNode = {
      name: entry.name,
      path: entry.path,
      type: entry.type,
      githubUrl: entry.githubUrl,
      ...(entry.type === "dir" ? { children: [] } : {}),
    };
    nodeMap.set(entry.path, node);

    const lastSlash = entry.path.lastIndexOf("/");
    if (lastSlash === -1) {
      roots.push(node);
    } else {
      const parentPath = entry.path.slice(0, lastSlash);
      const parent = nodeMap.get(parentPath);
      if (parent && parent.children) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }
  }

  return roots;
}

/**
 * 3. Fetches the repository directory tree from GET /repos/{owner}/{repo}/git/trees/{branch}?recursive=1.
 * Limits returned entries to MAX_TREE_ENTRIES to bound memory and UI/LLM context.
 */
export async function getRepositoryStructure(
  owner: string,
  repo: string,
  branch = "main",
  options?: GitHubFetchOptions
): Promise<GitHubStructureResult> {
  assertValidOwnerAndRepo(owner, repo);
  const safeBranch = encodeURIComponent(branch.trim() || "main");

  let data: RawGitHubTreeResponse;
  try {
    data = await githubFetch<RawGitHubTreeResponse>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${safeBranch}?recursive=1`,
      options
    );
  } catch (err) {
    // GitHub returns 409 Conflict for empty repositories with 0 commits
    if (err instanceof GitHubServiceError && err.status === 409) {
      return {
        branch,
        totalEntriesInRepo: 0,
        returnedEntries: 0,
        truncated: false,
        entries: [],
        tree: [],
      };
    }
    throw err;
  }

  const rawTree = Array.isArray(data.tree) ? data.tree : [];
  const validItems = rawTree.filter(
    (item) => item.type === "tree" || item.type === "blob"
  );

  const limitedItems = validItems.slice(0, MAX_TREE_ENTRIES);
  const truncated =
    Boolean(data.truncated) || validItems.length > MAX_TREE_ENTRIES;

  const entries: GitHubTreeEntry[] = limitedItems.map((item) => {
    const type: "dir" | "file" = item.type === "tree" ? "dir" : "file";
    const name = item.path.split("/").pop() ?? item.path;
    const encodedPath = item.path
      .split("/")
      .map((s) => encodeURIComponent(s))
      .join("/");
    const githubUrl = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${
      type === "dir" ? "tree" : "blob"
    }/${safeBranch}/${encodedPath}`;

    return {
      path: item.path,
      name,
      type,
      size: item.size ?? 0,
      githubUrl,
    };
  });

  return {
    branch,
    totalEntriesInRepo: validItems.length,
    returnedEntries: entries.length,
    truncated,
    entries,
    tree: buildNestedTree(entries),
  };
}

/**
 * 4. Fetches language byte counts from GET /repos/{owner}/{repo}/languages
 * and computes normalized percentages.
 */
export async function getRepositoryLanguages(
  owner: string,
  repo: string,
  options?: GitHubFetchOptions
): Promise<GitHubLanguageBreakdown> {
  assertValidOwnerAndRepo(owner, repo);

  const data = await githubFetch<Record<string, number>>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`,
    options
  );

  const entries = Object.entries(data).filter(
    ([, bytes]) => typeof bytes === "number" && bytes > 0
  );
  const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);

  if (totalBytes === 0) {
    return { totalBytes: 0, languages: [] };
  }

  const languages = entries
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Math.max(1, Math.round((bytes / totalBytes) * 100)),
    }));

  return { totalBytes, languages };
}

/**
 * 5. Fetches and decodes a single file from GET /repos/{owner}/{repo}/contents/{path}.
 * Validates the file path, rejects files exceeding MAX_FILE_BYTES, and preserves the GitHub html_url.
 */
export async function getFileContent(
  owner: string,
  repo: string,
  path: string,
  branch?: string,
  options?: GitHubFetchOptions
): Promise<GitHubFileContent> {
  assertValidOwnerAndRepo(owner, repo);

  let safePath: string;
  try {
    safePath = validateRepoFilePath(path);
  } catch (err) {
    throw new GitHubServiceError(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid file path.",
      400
    );
  }

  const encodedPath = safePath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");

  const refQuery = branch ? `?ref=${encodeURIComponent(branch)}` : "";
  const data = await githubFetch<RawGitHubContentResponse | RawGitHubContentResponse[]>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}${refQuery}`,
    options
  );

  if (Array.isArray(data) || data.type !== "file") {
    throw new GitHubServiceError(
      "INVALID_INPUT",
      `Path "${safePath}" is a directory, not a file.`,
      400
    );
  }

  if (data.size > MAX_FILE_BYTES) {
    throw new GitHubServiceError(
      "FILE_TOO_LARGE",
      `File "${safePath}" (${data.size} bytes) exceeds the ${MAX_FILE_BYTES} byte limit.`,
      413
    );
  }

  if (!data.content || data.encoding !== "base64") {
    throw new GitHubServiceError(
      "INVALID_RESPONSE",
      `Unable to decode file "${safePath}" from GitHub API response.`,
      502
    );
  }

  const decoded = decodeBase64Utf8(data.content);
  const { text, truncated } = truncateUtf8ToBytes(decoded, MAX_FILE_BYTES);

  return {
    path: data.path,
    name: data.name,
    sizeBytes: data.size,
    htmlUrl: data.html_url,
    content: text,
    truncated,
  };
}

/**
 * Selects and fetches only files relevant to a user's question,
 * respecting MAX_RELEVANT_FILES and MAX_TOTAL_CONTEXT_BYTES.
 */
export async function fetchRelevantFilesForQuestion(
  owner: string,
  repo: string,
  entries: GitHubTreeEntry[],
  question: string,
  branch?: string,
  options?: GitHubFetchOptions
): Promise<{
  files: GitHubFileContent[];
  totalBytesRetrieved: number;
}> {
  const keywords = question
    .toLowerCase()
    .replace(/[^a-z0-9_./-\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const fileEntries = entries.filter(
    (e) => e.type === "file" && e.size > 0 && e.size <= MAX_FILE_BYTES
  );

  const scored = fileEntries
    .map((entry) => {
      const lowerPath = entry.path.toLowerCase();
      let score = 0;

      for (const kw of keywords) {
        if (lowerPath.includes(kw)) score += 10;
      }

      // Slight boost for common manifest / entry files if keywords match setup/install/stack
      if (
        keywords.some((k) =>
          ["install", "setup", "run", "build", "config", "package", "deps"].includes(k)
        ) &&
        /(package\.json|pyproject\.toml|cargo\.toml|go\.mod|makefile|readme\.md)$/i.test(
          lowerPath
        )
      ) {
        score += 5;
      }

      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RELEVANT_FILES);

  const files: GitHubFileContent[] = [];
  let totalBytesRetrieved = 0;

  for (const { entry } of scored) {
    if (totalBytesRetrieved + entry.size > MAX_TOTAL_CONTEXT_BYTES) {
      continue;
    }
    try {
      const file = await getFileContent(owner, repo, entry.path, branch, options);
      totalBytesRetrieved += Buffer.byteLength(file.content, "utf-8");
      files.push(file);
    } catch {
      // Skip individual files that fail size/encoding checks without aborting context retrieval
    }
  }

  return { files, totalBytesRetrieved };
}
