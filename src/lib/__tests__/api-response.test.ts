import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ForbiddenError } from "@/lib/errors";
import { handleApiError, ok } from "@/lib/api-response";

describe("api-response helpers", () => {
  it("formats success responses with meta", async () => {
    const res = ok([{ id: "1" }], { page: 1, pageSize: 10, total: 1 });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({
      success: true,
      data: [{ id: "1" }],
      meta: { page: 1, pageSize: 10, total: 1 },
    });
  });

  it("formats ZodError as 400 VALIDATION_ERROR", async () => {
    const schema = z.object({ name: z.string().min(2, "名称太短") });
    const parsed = schema.safeParse({ name: "a" });
    if (parsed.success) {
      throw new Error("Expected failure");
    }

    const res = handleApiError(parsed.error);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json).toEqual({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "请求参数校验失败",
        details: { name: ["名称太短"] },
      },
    });
  });

  it("formats AppError with its statusCode and code", async () => {
    const res = handleApiError(new ForbiddenError("禁止访问"));
    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json).toEqual({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "禁止访问",
      },
    });
  });
});
