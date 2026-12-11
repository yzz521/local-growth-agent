import { describe, expect, it, vi } from "vitest";
import { ExternalServiceError } from "@/lib/errors";
import { DeepSeekProvider } from "@/modules/ai/deepseek-provider";

describe("DeepSeekProvider", () => {
  it("throws ExternalServiceError when API key is empty", () => {
    expect(() => new DeepSeekProvider({ apiKey: "   " })).toThrow(
      ExternalServiceError,
    );
  });

  it("parses completion response and token usage", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        model: "deepseek-chat",
        choices: [{ message: { content: "测试响应内容" } }],
        usage: {
          prompt_tokens: 12,
          completion_tokens: 8,
          total_tokens: 20,
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const provider = new DeepSeekProvider({ apiKey: "sk-test-key" });
    const result = await provider.complete({
      messages: [{ role: "user", content: "你好" }],
    });

    expect(result.content).toBe("测试响应内容");
    expect(result.model).toBe("deepseek-chat");
    expect(result.usage).toEqual({
      promptTokens: 12,
      completionTokens: 8,
      totalTokens: 20,
    });
    vi.unstubAllGlobals();
  });

  it("throws ExternalServiceError when DeepSeek returns non-2xx", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => "Unauthorized",
    });
    vi.stubGlobal("fetch", fetchMock);

    const provider = new DeepSeekProvider({ apiKey: "sk-bad-key" });
    await expect(
      provider.complete({ messages: [{ role: "user", content: "你好" }] }),
    ).rejects.toThrow(ExternalServiceError);
    vi.unstubAllGlobals();
  });
});
