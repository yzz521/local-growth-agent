import { MerchantStatus, type Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { assertMerchantOwnership } from "@/modules/auth/ownership";
import type { SessionUser } from "@/modules/auth/types";
import type {
  MerchantListResult,
  MerchantOverviewStats,
  MerchantRecord,
} from "@/modules/merchant/types";
import {
  createMerchantSchema,
  merchantQuerySchema,
  updateMerchantSchema,
  updateMerchantStatusSchema,
  type CreateMerchantInput,
  type MerchantQueryInput,
  type UpdateMerchantInput,
} from "@/modules/merchant/validation";

export async function listMerchants(
  currentUser: SessionUser,
  rawQuery: MerchantQueryInput = {},
): Promise<MerchantListResult> {
  const query = merchantQuerySchema.parse(rawQuery);
  const where: Prisma.MerchantWhereInput = {
    operatorId: currentUser.id,
  };

  if (query.industry) {
    where.industry = query.industry;
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.search && query.search.length > 0) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { city: { contains: query.search, mode: "insensitive" } },
      { district: { contains: query.search, mode: "insensitive" } },
      { contactName: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.pageSize;

  const [items, total] = await Promise.all([
    db.merchant.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: query.pageSize,
    }),
    db.merchant.count({ where }),
  ]);

  return {
    items,
    page: query.page,
    pageSize: query.pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  };
}

export async function getMerchantById(
  currentUser: SessionUser,
  merchantId: string,
): Promise<MerchantRecord> {
  const merchant = await db.merchant.findUnique({
    where: { id: merchantId },
  });

  if (!merchant) {
    throw new NotFoundError("未找到对应的商家档案");
  }

  assertMerchantOwnership(merchant.operatorId, currentUser);
  return merchant;
}

export async function createMerchant(
  currentUser: SessionUser,
  rawInput: CreateMerchantInput,
): Promise<MerchantRecord> {
  const data = createMerchantSchema.parse(rawInput);

  const merchant = await db.merchant.create({
    data: {
      operatorId: currentUser.id,
      name: data.name,
      industry: data.industry,
      status: data.status,
      priceTier: data.priceTier,
      city: data.city,
      district: data.district,
      address: data.address,
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      businessHours: data.businessHours,
      coreServices: data.coreServices,
      targetAudience: data.targetAudience,
      brandTone: data.brandTone,
      notes: data.notes,
    },
  });

  logger.info("Merchant created", {
    action: "merchant.create",
    userId: currentUser.id,
    merchantId: merchant.id,
    industry: merchant.industry,
  });

  return merchant;
}

export async function updateMerchant(
  currentUser: SessionUser,
  merchantId: string,
  rawInput: UpdateMerchantInput,
): Promise<MerchantRecord> {
  await getMerchantById(currentUser, merchantId);
  const data = updateMerchantSchema.parse(rawInput);

  const updated = await db.merchant.update({
    where: { id: merchantId },
    data,
  });

  logger.info("Merchant updated", {
    action: "merchant.update",
    userId: currentUser.id,
    merchantId: updated.id,
  });

  return updated;
}

export async function updateMerchantStatus(
  currentUser: SessionUser,
  merchantId: string,
  status: MerchantStatus,
): Promise<MerchantRecord> {
  await getMerchantById(currentUser, merchantId);
  const parsed = updateMerchantStatusSchema.parse({ status });

  const updated = await db.merchant.update({
    where: { id: merchantId },
    data: { status: parsed.status },
  });

  logger.info("Merchant status updated", {
    action: "merchant.updateStatus",
    userId: currentUser.id,
    merchantId: updated.id,
    status: updated.status,
  });

  return updated;
}

export async function getMerchantOverviewStats(
  currentUser: SessionUser,
): Promise<MerchantOverviewStats> {
  const baseWhere: Prisma.MerchantWhereInput = {
    operatorId: currentUser.id,
  };

  const [total, active, paused, archived, recentMerchants] = await Promise.all([
    db.merchant.count({ where: baseWhere }),
    db.merchant.count({ where: { ...baseWhere, status: MerchantStatus.ACTIVE } }),
    db.merchant.count({ where: { ...baseWhere, status: MerchantStatus.PAUSED } }),
    db.merchant.count({ where: { ...baseWhere, status: MerchantStatus.ARCHIVED } }),
    db.merchant.findMany({
      where: baseWhere,
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
  ]);

  return {
    total,
    active,
    paused,
    archived,
    recentMerchants,
  };
}
