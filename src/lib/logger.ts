export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  userId?: string;
  merchantId?: string;
  action?: string;
  requestId?: string;
  [key: string]: unknown;
}

function serializeError(error: unknown): Record<string, unknown> | undefined {
  if (!error) {
    return undefined;
  }
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
    };
  }
  return { raw: String(error) };
}

function writeLog(
  level: LogLevel,
  message: string,
  context?: LogContext,
  error?: unknown,
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(context ? { context } : {}),
    ...(error !== undefined ? { error: serializeError(error) } : {}),
  };

  const payload = JSON.stringify(entry);
  if (level === "error") {
    console.error(payload);
  } else if (level === "warn") {
    console.warn(payload);
  } else {
    console.info(payload);
  }
}

export const logger = {
  debug: (message: string, context?: LogContext): void => {
    if (process.env.NODE_ENV !== "production") {
      writeLog("debug", message, context);
    }
  },
  info: (message: string, context?: LogContext): void => {
    writeLog("info", message, context);
  },
  warn: (message: string, context?: LogContext, error?: unknown): void => {
    writeLog("warn", message, context, error);
  },
  error: (message: string, context?: LogContext, error?: unknown): void => {
    writeLog("error", message, context, error);
  },
};
