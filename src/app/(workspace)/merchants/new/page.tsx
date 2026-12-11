import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MerchantForm } from "@/components/merchants/merchant-form";
import { requireAdminSession } from "@/modules/auth/guard";

export const dynamic = "force-dynamic";

export default async function NewMerchantPage() {
  await requireAdminSession();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/merchants"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回商家列表</span>
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          新建商家档案
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          填写门店基础资料、主营项目与品牌定位，作为后续营销诊断与内容生成的数据底座。
        </p>
      </div>

      <MerchantForm mode="create" />
    </div>
  );
}
