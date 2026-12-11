import type { NextRequest } from "next/server";
import { MerchantStatus } from "@prisma/client";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/modules/auth/guard";
import {
  getMerchantById,
  updateMerchant,
  updateMerchantStatus,
} from "@/modules/merchant/service";
import type { UpdateMerchantInput } from "@/modules/merchant/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  let userId: string | undefined;
  let merchantId: string | undefined;
  try {
    const sessionUser = await requireAdminSession();
    userId = sessionUser.id;
    const params = await context.params;
    merchantId = params.id;

    const merchant = await getMerchantById(sessionUser, merchantId);
    return ok(merchant);
  } catch (error) {
    return handleApiError(error, {
      action: "api.merchants.get",
      userId,
      merchantId,
    });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  let userId: string | undefined;
  let merchantId: string | undefined;
  try {
    const sessionUser = await requireAdminSession();
    userId = sessionUser.id;
    const params = await context.params;
    merchantId = params.id;

    const body = (await request.json()) as UpdateMerchantInput;
    const updated = await updateMerchant(sessionUser, merchantId, body);
    return ok(updated);
  } catch (error) {
    return handleApiError(error, {
      action: "api.merchants.update",
      userId,
      merchantId,
    });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  let userId: string | undefined;
  let merchantId: string | undefined;
  try {
    const sessionUser = await requireAdminSession();
    userId = sessionUser.id;
    const params = await context.params;
    merchantId = params.id;

    const archived = await updateMerchantStatus(
      sessionUser,
      merchantId,
      MerchantStatus.ARCHIVED,
    );
    return ok(archived);
  } catch (error) {
    return handleApiError(error, {
      action: "api.merchants.archive",
      userId,
      merchantId,
    });
  }
}
