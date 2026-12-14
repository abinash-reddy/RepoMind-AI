export type RepoId = "vercel/ai" | "langchain-ai/langgraph" | "huggingface/smolagents" | string;

export interface RepoTreeNode {
  name: string;
  path: string;
  type: "dir" | "file";
  githubUrl: string;
  summary?: string;
  children?: RepoTreeNode[];
}

export interface TechLanguage {
  name: string;
  percentage: number;
  colorClass: string;
}

export interface TechFramework {
  name: string;
  category: string;
  evidence: string;
}

export interface ArchitectureModule {
  name: string;
  path: string;
  role: string;
  connections: string[];
}

export interface ArchitectureLayer {
  id: string;
  label: string;
  sublabel: string;
  tone: "lavender" | "blue" | "purple";
}

export interface InstallStep {
  title: string;
  command: string;
  note?: string;
}

export interface RecommendationItem {
  id: string;
  category: "Documentation" | "Maintainability" | "Missing Info";
  priority: "High" | "Medium" | "Low";
  title: string;
  description: string;
  evidence: string;
}

export interface AssistantCitation {
  label: string;
  path: string;
  url: string;
}

export interface AssistantPreset {
  question: string;
  answer: string;
  citations: AssistantCitation[];
}

export interface RepositoryAnalysis {
  id: string;
  isDemoSample: boolean;
  readmeFound?: boolean;
  treeTruncated?: boolean;
  totalTreeEntries?: number;
  overview: {
    name: string;
    owner: string;
    fullName: string;
    description: string;
    url: string;
    stars: string | null;
    forks: string | null;
    defaultBranch: string;
    license: string;
    lastUpdatedSample: string;
    topics: string[];
  };
  techStack: {
    languages: TechLanguage[];
    configFiles: {
      name: string;
      purpose: string;
      path: string;
    }[];
    frameworks: TechFramework[];
  };
  structure: RepoTreeNode[];
  architecture: {
    summary: string;
    pattern: string;
    observedFacts?: string[];
    inferredInsights?: string[];
    layers: ArchitectureLayer[];
    modules: ArchitectureModule[];
  };
  importantDependencies?: {
    name: string;
    purpose: string;
    evidence: string;
    githubUrl: string;
  }[];
  mainFoldersAndFiles?: {
    path: string;
    role: string;
    githubUrl: string;
  }[];
  evidenceLinks?: AssistantCitation[];
  installation: {
    prerequisites: string[];
    installCommands: InstallStep[];
    runCommands: InstallStep[];
    evidenceNote: string;
  };
  assistant: {
    suggestedQuestions: string[];
    presets: AssistantPreset[];
  };
  recommendations: RecommendationItem[];
}
