"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileCode2,
  Folder,
  FolderOpen,
  FolderTree,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { RepoTreeNode, RepositoryAnalysis } from "@/types/repository";

interface StructureSectionProps {
  structure: RepoTreeNode[];
  mainFoldersAndFiles?: RepositoryAnalysis["mainFoldersAndFiles"];
}

function TreeNodeRow({
  node,
  depth,
  expandedPaths,
  togglePath,
}: {
  node: RepoTreeNode;
  depth: number;
  expandedPaths: Set<string>;
  togglePath: (path: string) => void;
}) {
  const isDir = node.type === "dir";
  const hasChildren = isDir && Boolean(node.children?.length);
  const isExpanded = expandedPaths.has(node.path);

  return (
    <div>
      <div
        className="group flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-violet-50/60"
        style={{ paddingLeft: `${depth * 18 + 10}px` }}
      >
        <div className="flex min-w-0 items-center gap-2">
          {hasChildren ? (
            <button
              type="button"
              onClick={() => togglePath(node.path)}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-violet-100 hover:text-violet-700 cursor-pointer"
              aria-label={isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
            >
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <span className="w-5 shrink-0" />
          )}

          {isDir ? (
            isExpanded ? (
              <FolderOpen className="h-4 w-4 shrink-0 text-violet-600" />
            ) : (
              <Folder className="h-4 w-4 shrink-0 text-indigo-500" />
            )
          ) : (
            <FileCode2 className="h-4 w-4 shrink-0 text-slate-400" />
          )}

          <button
            type="button"
            onClick={() => hasChildren && togglePath(node.path)}
            className={`truncate font-mono text-xs ${
              isDir
                ? "font-semibold text-slate-800"
                : "font-normal text-slate-700"
            } ${hasChildren ? "cursor-pointer hover:text-violet-700" : "cursor-default"}`}
          >
            {node.name}
          </button>

          {node.summary && (
            <span className="hidden truncate text-xs text-slate-400 md:inline">
              — {node.summary}
            </span>
          )}
        </div>

        <a
          href={node.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-500 opacity-80 transition-all hover:bg-white hover:text-indigo-600 group-hover:opacity-100"
        >
          <span>GitHub</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {node.children!.map((child) => (
            <TreeNodeRow
              key={child.path}
              node={child}
              depth={depth + 1}
              expandedPaths={expandedPaths}
              togglePath={togglePath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function collectAllDirPaths(nodes: RepoTreeNode[]): string[] {
  const paths: string[] = [];
  for (const node of nodes) {
    if (node.type === "dir" && node.children?.length) {
      paths.push(node.path);
      paths.push(...collectAllDirPaths(node.children));
    }
  }
  return paths;
}

export function StructureSection({
  structure,
  mainFoldersAndFiles,
}: StructureSectionProps) {
  const [expandedPaths, setExpandedPaths] = React.useState<Set<string>>(() => {
    const firstDirs = structure
      .filter((n) => n.type === "dir" && n.children?.length)
      .map((n) => n.path);
    return new Set(firstDirs);
  });

  const togglePath = (path: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedPaths(new Set(collectAllDirPaths(structure)));
  };

  const collapseAll = () => {
    setExpandedPaths(new Set());
  };

  return (
    <section id="structure" className="scroll-mt-24">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <FolderTree className="h-4 w-4" />
            </div>
            <div>
              <CardTitle>Repository Structure</CardTitle>
              <CardDescription>
                Interactive folder tree with direct links to GitHub paths
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={expandAll}>
              Expand all
            </Button>
            <Button variant="outline" size="sm" onClick={collapseAll}>
              Collapse all
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {mainFoldersAndFiles && mainFoldersAndFiles.length > 0 && (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {mainFoldersAndFiles.map((item) => (
                <a
                  key={item.path}
                  href={item.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3 transition-colors hover:border-violet-300 hover:bg-violet-50/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-slate-900 group-hover:text-violet-800">
                      {item.path}
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-slate-400 group-hover:text-violet-600" />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.role}</p>
                </a>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-2">
            {structure.length === 0 ? (
              <p className="p-4 text-center text-xs text-slate-500">
                No directory entries were returned for this repository.
              </p>
            ) : (
              structure.map((node) => (
                <TreeNodeRow
                  key={node.path}
                  node={node}
                  depth={0}
                  expandedPaths={expandedPaths}
                  togglePath={togglePath}
                />
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
