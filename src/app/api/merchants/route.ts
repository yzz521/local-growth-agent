import type { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/modules/auth/guard";
import { createMerchant, listMerchants } from "@/modules/merchant/service";
import type { CreateMerchantInput } from "@/modules/merchant/validation";

export async function GET(request: NextRequest) {
  let userId: string | undefined;
  try {
    const sessionUser = await requireAdminSession();
    userId = sessionUser.id;

    const { searchParams } = request.nextUrl;
    const result = await listMerchants(sessionUser, {
      search: searchParams.get("search") ?? undefined,
      industry: (searchParams.get("industry") as never) ?? undefined,
      status: (searchParams.get("status") as never) ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    return ok(result.items, {
      page: result.page,
      pageSize: result.pageSize,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    return handleApiError(error, { action: "api.merchants.list", userId });
  }
}

export async function POST(request: NextRequest) {
  let userId: string | undefined;
  try {
    const sessionUser = await requireAdminSession();
    userId = sessionUser.id;

    const body = (await request.json()) as CreateMerchantInput;
    const merchant = await createMerchant(sessionUser, body);

    return created(merchant);
  } catch (error) {
    return handleApiError(error, { action: "api.merchants.create", userId });
  }
}
