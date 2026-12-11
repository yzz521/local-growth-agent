import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  IndustryCategory,
  MerchantStatus,
  PriceTier,
  UserRole,
} from "@prisma/client";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/modules/auth/types";

const mockDb = vi.hoisted(() => ({
  merchant: {
    findMany: vi.fn(),
    count: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  db: mockDb,
}));

import {
  createMerchant,
  getMerchantById,
  getMerchantOverviewStats,
  listMerchants,
  updateMerchant,
  updateMerchantStatus,
} from "@/modules/merchant/service";

const operatorA: SessionUser = {
  id: "user_a",
  email: "a@localgrowth.local",
  name: "运营 A",
  role: UserRole.ADMIN,
};

const operatorB: SessionUser = {
  id: "user_b",
  email: "b@localgrowth.local",
  name: "运营 B",
  role: UserRole.OPERATOR,
};

const sampleMerchant = {
  id: "m_1",
  operatorId: "user_a",
  name: "素颜肌密皮肤管理中心",
  industry: IndustryCategory.BEAUTY_SALON,
  status: MerchantStatus.ACTIVE,
  priceTier: PriceTier.MID_RANGE,
  city: "上海",
  district: "静安寺",
  address: "南京西路 1688 号",
  contactName: "林店长",
  contactPhone: "13800001234",
  businessHours: "10:00 - 21:30",
  coreServices: ["超微小气泡", "光子嫩肤"],
  targetAudience: "周边白领女性",
  brandTone: "专业克制",
  notes: null,
  createdAt: new Date("2026-12-01T00:00:00Z"),
  updatedAt: new Date("2026-12-10T00:00:00Z"),
};

describe("merchant service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("scopes listMerchants strictly to the current operatorId", async () => {
    mockDb.merchant.findMany.mockResolvedValue([sampleMerchant]);
    mockDb.merchant.count.mockResolvedValue(1);

    const result = await listMerchants(operatorA, {
      search: "素颜",
      industry: IndustryCategory.BEAUTY_SALON,
      page: 1,
      pageSize: 10,
    });

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(mockDb.merchant.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          operatorId: "user_a",
          industry: IndustryCategory.BEAUTY_SALON,
        }),
      }),
    );
  });

  it("throws NotFoundError when merchant does not exist", async () => {
    mockDb.merchant.findUnique.mockResolvedValue(null);

    await expect(getMerchantById(operatorA, "missing_id")).rejects.toThrow(
      NotFoundError,
    );
  });

  it("enforces operator isolation in getMerchantById", async () => {
    mockDb.merchant.findUnique.mockResolvedValue(sampleMerchant);

    await expect(getMerchantById(operatorB, "m_1")).rejects.toThrow(
      ForbiddenError,
    );
  });

  it("creates a merchant associated with current operatorId", async () => {
    mockDb.merchant.create.mockResolvedValue(sampleMerchant);

    const created = await createMerchant(operatorA, {
      name: "素颜肌密皮肤管理中心",
      city: "上海",
      industry: IndustryCategory.BEAUTY_SALON,
      coreServices: ["超微小气泡"],
    });

    expect(created.id).toBe("m_1");
    expect(mockDb.merchant.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        operatorId: "user_a",
        name: "素颜肌密皮肤管理中心",
        city: "上海",
      }),
    });
  });

  it("updates merchant fields and status after ownership check", async () => {
    mockDb.merchant.findUnique.mockResolvedValue(sampleMerchant);
    mockDb.merchant.update.mockResolvedValue({
      ...sampleMerchant,
      status: MerchantStatus.PAUSED,
    });

    const updated = await updateMerchant(operatorA, "m_1", {
      notes: "节前调整",
    });
    expect(updated.status).toBe(MerchantStatus.PAUSED);

    const statusUpdated = await updateMerchantStatus(
      operatorA,
      "m_1",
      MerchantStatus.ARCHIVED,
    );
    expect(statusUpdated).toBeDefined();
    expect(mockDb.merchant.update).toHaveBeenLastCalledWith({
      where: { id: "m_1" },
      data: { status: MerchantStatus.ARCHIVED },
    });
  });

  it("aggregates overview stats for the current operator", async () => {
    mockDb.merchant.count
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1);
    mockDb.merchant.findMany.mockResolvedValue([sampleMerchant]);

    const stats = await getMerchantOverviewStats(operatorA);
    expect(stats).toEqual({
      total: 5,
      active: 3,
      paused: 1,
      archived: 1,
      recentMerchants: [sampleMerchant],
    });
  });
});
