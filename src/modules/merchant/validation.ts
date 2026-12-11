import { z } from "zod";
import {
  IndustryCategory,
  MerchantStatus,
  PriceTier,
} from "@prisma/client";

const optionalText = (maxLen: number, label: string) =>
  z
    .string()
    .trim()
    .max(maxLen, `${label}不能超过 ${maxLen} 个字符`)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null));

const coreServicesSchema = z
  .array(z.string().trim().min(1).max(40, "单个主营项目不能超过 40 个字符"))
  .max(20, "主营项目最多填写 20 项")
  .default([])
  .transform((items) => Array.from(new Set(items.filter(Boolean))));

export const createMerchantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "门店名称至少需要 2 个字符")
    .max(80, "门店名称不能超过 80 个字符"),
  industry: z.nativeEnum(IndustryCategory).default(IndustryCategory.BEAUTY_SALON),
  status: z.nativeEnum(MerchantStatus).default(MerchantStatus.ACTIVE),
  priceTier: z.nativeEnum(PriceTier).default(PriceTier.MID_RANGE),
  city: z
    .string()
    .trim()
    .min(2, "请填写所在城市")
    .max(40, "城市名称不能超过 40 个字符"),
  district: optionalText(60, "商圈/区域"),
  address: optionalText(200, "详细地址"),
  contactName: optionalText(40, "联系人姓名"),
  contactPhone: z
    .string()
    .trim()
    .max(30, "联系电话不能超过 30 个字符")
    .regex(/^[0-9+\-\s()]*$/, "联系电话格式不正确")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  businessHours: optionalText(80, "营业时间"),
  coreServices: coreServicesSchema,
  targetAudience: optionalText(200, "目标客群"),
  brandTone: optionalText(120, "品牌调性"),
  notes: optionalText(1000, "运营备注"),
});

export const updateMerchantSchema = createMerchantSchema.partial();

export const updateMerchantStatusSchema = z.object({
  status: z.nativeEnum(MerchantStatus),
});

export const merchantQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
  industry: z.nativeEnum(IndustryCategory).optional(),
  status: z.nativeEnum(MerchantStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export type CreateMerchantInput = z.input<typeof createMerchantSchema>;
export type UpdateMerchantInput = z.input<typeof updateMerchantSchema>;
export type MerchantQueryInput = z.input<typeof merchantQuerySchema>;
