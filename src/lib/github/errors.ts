export type GitHubErrorCode =
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "INVALID_INPUT"
  | "INVALID_RESPONSE"
  | "FILE_TOO_LARGE"
  | "API_ERROR";

export class GitHubServiceError extends Error {
  public readonly code: GitHubErrorCode;
  public readonly status: number;
  public readonly retryAfterSeconds?: number;

  constructor(
    code: GitHubErrorCode,
    message: string,
    status = 500,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "GitHubServiceError";
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}
