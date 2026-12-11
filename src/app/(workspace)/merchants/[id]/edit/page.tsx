import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MerchantForm } from "@/components/merchants/merchant-form";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import { requireAdminSession } from "@/modules/auth/guard";
import { getMerchantById } from "@/modules/merchant/service";

export const dynamic = "force-dynamic";

interface EditMerchantPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMerchantPage({
  params,
}: EditMerchantPageProps) {
  const sessionUser = await requireAdminSession();
  const { id } = await params;

  let merchant;
  try {
    merchant = await getMerchantById(sessionUser, id);
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ForbiddenError) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/merchants/${merchant.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回商家详情</span>
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          编辑商家：{merchant.name}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          更新门店基础档案与运营定位信息。
        </p>
      </div>

      <MerchantForm mode="edit" initialData={merchant} />
    </div>
  );
}
