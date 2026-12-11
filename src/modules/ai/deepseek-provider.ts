import { ExternalServiceError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import type {
  AICompletionRequest,
  AICompletionResponse,
  AIProvider,
} from "@/modules/ai/types";

interface DeepSeekApiResponse {
  model?: string;
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export interface DeepSeekProviderOptions {
  apiKey: string;
  baseUrl?: string;
  defaultModel?: string;
}

export class DeepSeekProvider implements AIProvider {
  public readonly name = "deepseek";
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly defaultModel: string;

  constructor(options: DeepSeekProviderOptions) {
    if (!options.apiKey.trim()) {
      throw new ExternalServiceError("DEEPSEEK_API_KEY 未配置，无法调用 AI 服务");
    }
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? "https://api.deepseek.com").replace(/\/+$/, "");
    this.defaultModel = options.defaultModel ?? "deepseek-chat";
  }

  public async complete(request: AICompletionRequest): Promise<AICompletionResponse> {
    const model = request.model ?? this.defaultModel;
    const url = `${this.baseUrl}/v1/chat/completions`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: request.messages,
        temperature: request.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? 1500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      logger.error("DeepSeek API request failed", {
        action: "ai.complete",
        status: response.status,
        model,
      });
      throw new ExternalServiceError(`DeepSeek 服务响应异常 (${response.status})`, {
        status: response.status,
        body: errorText.slice(0, 500),
      });
    }

    const payload = (await response.json()) as DeepSeekApiResponse;
    const content = payload.choices?.[0]?.message?.content;

    if (!content) {
      throw new ExternalServiceError("DeepSeek 返回内容为空");
    }

    return {
      content,
      model: payload.model ?? model,
      usage: payload.usage
        ? {
            promptTokens: payload.usage.prompt_tokens ?? 0,
            completionTokens: payload.usage.completion_tokens ?? 0,
            totalTokens: payload.usage.total_tokens ?? 0,
          }
        : undefined,
    };
  }
}
