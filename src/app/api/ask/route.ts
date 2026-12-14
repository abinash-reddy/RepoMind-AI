import { NextResponse } from "next/server";
import { parseGitHubRepoInput } from "@/lib/github-url";
import { GitHubServiceError } from "@/lib/github/errors";
import {
  fetchRelevantFilesForQuestion,
  getRepositoryInfo,
  getRepositoryStructure,
} from "@/lib/github/service";

export async function POST(request: Request) {
  let body: { url?: unknown; question?: unknown };
  try {
    body = (await request.json()) as { url?: unknown; question?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawUrl = typeof body.url === "string" ? body.url : "";
  const question = typeof body.question === "string" ? body.question.trim() : "";

  if (!question) {
    return NextResponse.json(
      { error: "Please provide a question to ask about the repository." },
      { status: 400 }
    );
  }

  const { parsed, error: validationError } = parseGitHubRepoInput(rawUrl);
  if (validationError || !parsed) {
    return NextResponse.json(
      { error: validationError ?? "Invalid GitHub repository URL." },
      { status: 400 }
    );
  }

  try {
    const info = await getRepositoryInfo(parsed.owner, parsed.repo);
    const structure = await getRepositoryStructure(
      parsed.owner,
      parsed.repo,
      info.defaultBranch
    );

    const { files, totalBytesRetrieved } = await fetchRelevantFilesForQuestion(
      parsed.owner,
      parsed.repo,
      structure.entries,
      question,
      info.defaultBranch
    );

    if (files.length === 0) {
      return NextResponse.json({
        answer: `No specific files in the indexed tree (${structure.returnedEntries} entries) matched keywords in your question for ${info.fullName}. Try mentioning a directory, config file, or module name.`,
        citations: [
          {
            label: info.fullName,
            path: "Repository Root",
            url: info.htmlUrl,
          },
        ],
        retrievedFilesCount: 0,
        totalBytesRetrieved: 0,
      });
    }

    const fileSummaries = files
      .map(
        (f) =>
          `${f.path} (${f.sizeBytes} bytes): ${f.content
            .replace(/\s+/g, " ")
            .slice(0, 180)}...`
      )
      .join(" | ");

    return NextResponse.json({
      answer: `Retrieved ${files.length} relevant file(s) (${totalBytesRetrieved} bytes total) from ${info.fullName}: ${fileSummaries}`,
      citations: files.map((f) => ({
        label: f.path,
        path: f.path,
        url: f.htmlUrl,
      })),
      retrievedFilesCount: files.length,
      totalBytesRetrieved,
    });
  } catch (err) {
    if (err instanceof GitHubServiceError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Unexpected error while retrieving relevant files." },
      { status: 500 }
    );
  }
}
