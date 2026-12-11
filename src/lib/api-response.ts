import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError, ErrorCode, ValidationError, normalizeError } from "@/lib/errors";
import { logger } from "@/lib/logger";

export interface ApiMeta {
  page?: number;
  pageSize?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export function ok<T>(
  data: T,
  meta?: ApiMeta,
  status = 200,
): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    { status },
  );
}

export function created<T>(data: T): NextResponse<ApiSuccessResponse<T>> {
  return ok(data, undefined, 201);
}

export function fail(
  error: AppError,
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details !== undefined ? { details: error.details } : {}),
      },
    },
    { status: error.statusCode },
  );
}

export function handleApiError(
  error: unknown,
  context?: { action?: string; userId?: string; merchantId?: string },
): NextResponse<ApiErrorResponse> {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "_root";
      if (!fieldErrors[key]) {
        fieldErrors[key] = [];
      }
      fieldErrors[key].push(issue.message);
    }
    const validationError = new ValidationError("请求参数校验失败", fieldErrors);
    logger.warn("API validation error", context, validationError);
    return fail(validationError);
  }

  const normalized = normalizeError(error);
  if (normalized.statusCode >= 500) {
    logger.error("API internal error", context, error);
  } else {
    logger.warn("API request rejected", {
      ...context,
      code: normalized.code,
      statusCode: normalized.statusCode,
    });
  }

  return fail(normalized);
}
