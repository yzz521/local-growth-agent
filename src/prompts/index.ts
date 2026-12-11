export interface PromptTemplate<TVariables extends Record<string, string>> {
  id: string;
  version: string;
  description: string;
  buildSystemPrompt(): string;
  buildUserPrompt(variables: TVariables): string;
}

/**
 * 提示词注册表占位：所有业务提示词模板统一在此目录按模块维护，
 * 严禁散落在页面组件或路由处理器中。
 * 后续阶段（门店诊断、关键词分析、内容生成、月报总结）将在此注册对应模板。
 */
export const PROMPT_REGISTRY_VERSION = "0.1.0";
