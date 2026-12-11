import { ForbiddenError } from "@/lib/errors";
import type { SessionUser } from "@/modules/auth/types";

export function assertMerchantOwnership(
  merchantOperatorId: string,
  currentUser: SessionUser,
): void {
  if (merchantOperatorId !== currentUser.id) {
    throw new ForbiddenError("无权访问或修改其他运营者的商家数据");
  }
}
