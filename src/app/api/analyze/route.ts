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

function mapAnalyzeError(err: unknown): {
  message: string;
  status: number;
  code?: string;
} {
  if (err instanceof GitHubServiceError) {
    return { message: err.message, status: err.status, code: err.code };
  }
  if (err instanceof AgentExecutionError) {
    return { message: err.message, status: err.status };
  }
  if (err instanceof Error && err.name === "AbortError") {
    return {
      message: "Repository analysis timed out or was cancelled.",
      status: 504,
    };
  }
  return {
    message: "Unable to complete AI repository analysis at this time.",
    status: 500,
  };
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

  const wantsStream =
    request.headers.get("accept")?.includes("application/x-ndjson") ?? false;

  if (wantsStream) {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (payload: unknown) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
        };

        try {
          send({
            type: "stage",
            stageId: "validate",
            status: "completed",
            toolName: "parseGitHubRepoInput",
            message: `Validated ${parsed.fullName}`,
          });

          const { analysis } = await runRepoMindAgent(
            parsed.owner,
            parsed.repo,
            {
              abortSignal: request.signal,
              onStageEvent: (event) => send({ type: "stage", ...event }),
            }
          );

          send({ type: "complete", analysis });
        } catch (err) {
          const mapped = mapAnalyzeError(err);
          send({
            type: "error",
            error: mapped.message,
            status: mapped.status,
            code: mapped.code,
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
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
    const mapped = mapAnalyzeError(err);
    return NextResponse.json(
      { error: mapped.message, ...(mapped.code ? { code: mapped.code } : {}) },
      { status: mapped.status }
    );
  }
}
