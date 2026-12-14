import type { RepoTreeNode } from "@/types/repository";

export interface GitHubRepoInfo {
  owner: string;
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  defaultBranch: string;
  stars: number;
  forks: number;
  openIssues: number;
  license: string | null;
  topics: string[];
  primaryLanguage: string | null;
  isPrivate: boolean;
  updatedAt: string;
}

export interface GitHubReadmeResult {
  found: boolean;
  path: string | null;
  htmlUrl: string | null;
  content: string | null;
  sizeBytes: number;
  truncated: boolean;
}

export interface GitHubTreeEntry {
  path: string;
  name: string;
  type: "dir" | "file";
  size: number;
  githubUrl: string;
}

export interface GitHubStructureResult {
  branch: string;
  totalEntriesInRepo: number;
  returnedEntries: number;
  truncated: boolean;
  entries: GitHubTreeEntry[];
  tree: RepoTreeNode[];
}

export interface GitHubLanguageItem {
  name: string;
  bytes: number;
  percentage: number;
}

export interface GitHubLanguageBreakdown {
  totalBytes: number;
  languages: GitHubLanguageItem[];
}

export interface GitHubFileContent {
  path: string;
  name: string;
  sizeBytes: number;
  htmlUrl: string;
  content: string;
  truncated: boolean;
}
