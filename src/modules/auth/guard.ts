import { UserRole } from "@prisma/client";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { auth } from "@/modules/auth/config";
import type { SessionUser } from "@/modules/auth/types";

export { assertMerchantOwnership } from "@/modules/auth/ownership";

export async function getCurrentSession(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return session.user;
}

export async function requireAdminSession(): Promise<SessionUser> {
  const user = await getCurrentSession();
  if (!user) {
    throw new UnauthorizedError("请先登录工作台");
  }

  if (user.role !== UserRole.ADMIN && user.role !== UserRole.OPERATOR) {
    throw new ForbiddenError("当前账号无权访问运营工作台");
  }

  return user;
}
