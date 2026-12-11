import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MerchantDetailActions } from "@/components/merchants/merchant-detail-actions";
import { MerchantStatusBadge } from "@/components/merchants/merchant-status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import { requireAdminSession } from "@/modules/auth/guard";
import { getMerchantById } from "@/modules/merchant/service";
import {
  INDUSTRY_LABEL_MAP,
  PRICE_TIER_LABEL_MAP,
} from "@/modules/merchant/types";

export const dynamic = "force-dynamic";

interface MerchantDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function MerchantDetailPage({
  params,
}: MerchantDetailPageProps) {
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
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/merchants"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回商家列表</span>
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {merchant.name}
            </h1>
            <MerchantStatusBadge status={merchant.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {INDUSTRY_LABEL_MAP[merchant.industry]} · {merchant.city}
            {merchant.district ? ` · ${merchant.district}` : ""}
          </p>
        </div>

        <MerchantDetailActions
          merchantId={merchant.id}
          currentStatus={merchant.status}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>门店基础与定位</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="text-xs font-medium text-slate-500">所属行业</div>
              <div className="mt-1 text-sm text-slate-900">
                {INDUSTRY_LABEL_MAP[merchant.industry]}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">客单价定位</div>
              <div className="mt-1 text-sm text-slate-900">
                {PRICE_TIER_LABEL_MAP[merchant.priceTier]}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">所在城市 / 商圈</div>
              <div className="mt-1 text-sm text-slate-900">
                {merchant.city}
                {merchant.district ? ` · ${merchant.district}` : ""}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">营业时间</div>
              <div className="mt-1 text-sm text-slate-900">
                {merchant.businessHours || "未填写"}
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="text-xs font-medium text-slate-500">详细地址</div>
              <div className="mt-1 text-sm text-slate-900">
                {merchant.address || "未填写"}
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="text-xs font-medium text-slate-500">主营项目 / 特色服务</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {merchant.coreServices.length > 0 ? (
                  merchant.coreServices.map((srv) => (
                    <Badge key={srv}>{srv}</Badge>
                  ))
                ) : (
                  <span className="text-sm text-slate-400">未填写</span>
                )}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">目标客群</div>
              <div className="mt-1 text-sm text-slate-900">
                {merchant.targetAudience || "未填写"}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">品牌调性</div>
              <div className="mt-1 text-sm text-slate-900">
                {merchant.brandTone || "未填写"}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>联系与运营备注</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-xs font-medium text-slate-500">联系人</div>
              <div className="mt-1 text-sm text-slate-900">
                {merchant.contactName || "未填写"}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">联系电话</div>
              <div className="mt-1 text-sm text-slate-900">
                {merchant.contactPhone || "未填写"}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">运营备注</div>
              <div className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                {merchant.notes || "暂无备注"}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs text-slate-400 space-y-1">
              <div>
                创建时间：{merchant.createdAt.toLocaleString("zh-CN")}
              </div>
              <div>
                更新时间：{merchant.updatedAt.toLocaleString("zh-CN")}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
