import {
  IndustryCategory,
  MerchantStatus,
  PriceTier,
  type Merchant,
} from "@prisma/client";

export { IndustryCategory, MerchantStatus, PriceTier };

export interface EnumOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

export const INDUSTRY_OPTIONS: ReadonlyArray<EnumOption<IndustryCategory>> = [
  { value: IndustryCategory.BEAUTY_SALON, label: "美容护肤" },
  { value: IndustryCategory.HAIR_SALON, label: "美发造型" },
  { value: IndustryCategory.NAIL_LASH, label: "美甲美睫" },
  { value: IndustryCategory.MEDICAL_AESTHETICS, label: "轻医美" },
  { value: IndustryCategory.BODY_SPA, label: "形体 SPA" },
  { value: IndustryCategory.OTHER_LOCAL, label: "其他本地生活" },
];

export const STATUS_OPTIONS: ReadonlyArray<EnumOption<MerchantStatus>> = [
  { value: MerchantStatus.ACTIVE, label: "运营中" },
  { value: MerchantStatus.PAUSED, label: "已暂停" },
  { value: MerchantStatus.ARCHIVED, label: "已归档" },
];

export const PRICE_TIER_OPTIONS: ReadonlyArray<EnumOption<PriceTier>> = [
  { value: PriceTier.BUDGET, label: "平价引流（< ¥150）" },
  { value: PriceTier.MID_RANGE, label: "中端品质（¥150 - ¥500）" },
  { value: PriceTier.PREMIUM, label: "高端定制（> ¥500）" },
];

export const INDUSTRY_LABEL_MAP: Record<IndustryCategory, string> = {
  BEAUTY_SALON: "美容护肤",
  HAIR_SALON: "美发造型",
  NAIL_LASH: "美甲美睫",
  MEDICAL_AESTHETICS: "轻医美",
  BODY_SPA: "形体 SPA",
  OTHER_LOCAL: "其他本地生活",
};

export const STATUS_LABEL_MAP: Record<MerchantStatus, string> = {
  ACTIVE: "运营中",
  PAUSED: "已暂停",
  ARCHIVED: "已归档",
};

export const PRICE_TIER_LABEL_MAP: Record<PriceTier, string> = {
  BUDGET: "平价引流（< ¥150）",
  MID_RANGE: "中端品质（¥150 - ¥500）",
  PREMIUM: "高端定制（> ¥500）",
};

export type MerchantRecord = Merchant;

export interface MerchantListResult {
  items: MerchantRecord[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface MerchantOverviewStats {
  total: number;
  active: number;
  paused: number;
  archived: number;
  recentMerchants: MerchantRecord[];
}
