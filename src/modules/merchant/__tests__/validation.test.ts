import { describe, expect, it } from "vitest";
import { IndustryCategory, MerchantStatus, PriceTier } from "@prisma/client";
import {
  createMerchantSchema,
  merchantQuerySchema,
  updateMerchantSchema,
} from "@/modules/merchant/validation";

describe("merchant validation schemas", () => {
  it("normalizes and validates a complete merchant payload", () => {
    const parsed = createMerchantSchema.parse({
      name: "  静安素颜肌密皮肤管理中心  ",
      industry: IndustryCategory.BEAUTY_SALON,
      status: MerchantStatus.ACTIVE,
      priceTier: PriceTier.MID_RANGE,
      city: " 上海 ",
      district: " 静安寺 ",
      contactPhone: "138-0000-1234",
      coreServices: ["超微小气泡", "超微小气泡", " 光子嫩肤 "],
    });

    expect(parsed.name).toBe("静安素颜肌密皮肤管理中心");
    expect(parsed.city).toBe("上海");
    expect(parsed.district).toBe("静安寺");
    expect(parsed.coreServices).toEqual(["超微小气泡", "光子嫩肤"]);
  });

  it("converts empty optional strings to null", () => {
    const parsed = createMerchantSchema.parse({
      name: "测试美容院",
      city: "杭州",
      district: "   ",
      address: "",
      contactPhone: "",
    });

    expect(parsed.district).toBeNull();
    expect(parsed.address).toBeNull();
    expect(parsed.contactPhone).toBeNull();
  });

  it("rejects invalid phone numbers and short store names", () => {
    const result = createMerchantSchema.safeParse({
      name: "A",
      city: "北京",
      contactPhone: "abc-invalid-phone",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("name");
      expect(paths).toContain("contactPhone");
    }
  });

  it("allows partial updates in updateMerchantSchema", () => {
    const parsed = updateMerchantSchema.parse({
      status: MerchantStatus.PAUSED,
      notes: "暂停两周档期",
    });

    expect(parsed.status).toBe(MerchantStatus.PAUSED);
    expect(parsed.notes).toBe("暂停两周档期");
    expect(parsed.name).toBeUndefined();
  });

  it("coerces pagination parameters in merchantQuerySchema", () => {
    const parsed = merchantQuerySchema.parse({
      page: "2",
      pageSize: "20",
      search: " 静安 ",
    });

    expect(parsed.page).toBe(2);
    expect(parsed.pageSize).toBe(20);
    expect(parsed.search).toBe("静安");
  });
});
