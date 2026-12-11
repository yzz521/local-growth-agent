import { getEnv } from "@/lib/env";
import { ExternalServiceError } from "@/lib/errors";
import { DeepSeekProvider } from "@/modules/ai/deepseek-provider";
import type { AIProvider } from "@/modules/ai/types";

export function getAIProvider(): AIProvider {
  const env = getEnv();
  if (!env.DEEPSEEK_API_KEY) {
    throw new ExternalServiceError("DEEPSEEK_API_KEY 未配置，请在环境变量中设置");
  }

  return new DeepSeekProvider({
    apiKey: env.DEEPSEEK_API_KEY,
    baseUrl: env.DEEPSEEK_BASE_URL,
    defaultModel: env.DEEPSEEK_MODEL,
  });
}

export type {
  AICompletionRequest,
  AICompletionResponse,
  AICompletionUsage,
  AIMessage,
  AIMessageRole,
  AIProvider,
} from "@/modules/ai/types";
