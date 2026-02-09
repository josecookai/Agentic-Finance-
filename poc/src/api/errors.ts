export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "POLICY_DENIED"
  | "APPROVAL_REQUIRED"
  | "PROVIDER_ERROR";

export class ApiError extends Error {
  public readonly code: ApiErrorCode;
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(code: ApiErrorCode, message: string, statusCode: number, details?: unknown) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function toErrorResponse(err: unknown): {
  statusCode: number;
  body: { error: { code: ApiErrorCode; message: string; details?: unknown } };
} {
  if (err instanceof ApiError) {
    return {
      statusCode: err.statusCode,
      body: { error: { code: err.code, message: err.message, details: err.details } }
    };
  }
  return {
    statusCode: 500,
    body: { error: { code: "PROVIDER_ERROR", message: "Unexpected error." } }
  };
}

