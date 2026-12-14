import { NextResponse } from "next/server";
import { z } from "zod";
import { parseGitHubRepoInput } from "@/lib/github-url";
import { GitHubServiceError } from "@/lib/github/errors";
import {
  AgentExecutionError,
  runRepoMindAgent,
} from "@/lib/agent/repomind-agent";
import { checkRateLimit } from "@/lib/rate-limit";

const AnalyzeRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "Please enter a GitHub repository URL.")
    .max(300, "Repository URL is too long."),
});

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") ?? "local-client";
}

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const rateLimit = checkRateLimit(clientKey, 10, 60_000);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many analysis requests. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const bodyResult = AnalyzeRequestSchema.safeParse(rawBody);
  if (!bodyResult.success) {
    return NextResponse.json(
      {
        error:
          bodyResult.error.issues[0]?.message ??
          "Invalid repository analysis request.",
      },
      { status: 400 }
    );
  }

  const { parsed, error: urlError } = parseGitHubRepoInput(bodyResult.data.url);
  if (urlError || !parsed) {
    return NextResponse.json(
      { error: urlError ?? "Invalid GitHub repository URL." },
      { status: 400 }
    );
  }

  try {
    const { analysis } = await runRepoMindAgent(parsed.owner, parsed.repo, {
      abortSignal: request.signal,
    });

    return NextResponse.json(analysis, {
      status: 200,
      headers: {
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch (err) {
    if (err instanceof GitHubServiceError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
        },
        { status: err.status }
      );
    }

    if (err instanceof AgentExecutionError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status }
      );
    }

    if (err instanceof Error && err.name === "AbortError") {
      return NextResponse.json(
        { error: "Repository analysis timed out or was cancelled." },
        { status: 504 }
      );
    }

    // Never expose internal stack traces or secret values to the browser
    return NextResponse.json(
      { error: "Unable to complete AI repository analysis at this time." },
      { status: 500 }
    );
  }
}
