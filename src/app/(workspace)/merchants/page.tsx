import Link from "next/link";
import { Plus, Store } from "lucide-react";
import { MerchantListFilters } from "@/components/merchants/merchant-list-filters";
import { MerchantStatusBadge } from "@/components/merchants/merchant-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdminSession } from "@/modules/auth/guard";
import { listMerchants } from "@/modules/merchant/service";
import {
  INDUSTRY_LABEL_MAP,
  PRICE_TIER_LABEL_MAP,
} from "@/modules/merchant/types";

export const dynamic = "force-dynamic";

interface MerchantsPageProps {
  searchParams: Promise<{
    search?: string;
    industry?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function MerchantsPage({ searchParams }: MerchantsPageProps) {
  const sessionUser = await requireAdminSession();
  const params = await searchParams;

  const result = await listMerchants(sessionUser, {
    search: params.search,
    industry: (params.industry as never) || undefined,
    status: (params.status as never) || undefined,
    page: params.page ?? "1",
    pageSize: 12,
  });

  function buildPageHref(nextPage: number): string {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.industry) query.set("industry", params.industry);
    if (params.status) query.set("status", params.status);
    query.set("page", String(nextPage));
    return `/merchants?${query.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            商家管理
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            共 {result.total} 家商家档案，支持按行业、状态与关键词快速检索
          </p>
        </div>
        <Link href="/merchants/new">
          <Button>
            <Plus className="h-4 w-4" />
            <span>新建商家</span>
          </Button>
        </Link>
      </div>

      <MerchantListFilters
        initialSearch={params.search ?? ""}
        initialIndustry={params.industry ?? ""}
        initialStatus={params.status ?? ""}
      />

      <Card>
        <CardContent className="p-0">
          {result.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <Store className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900">
                没有找到符合条件的商家
              </p>
              <p className="mt-1 text-xs text-slate-500">
                您可以调整筛选条件，或直接新建一家门店档案。
              </p>
              <Link href="/merchants/new" className="mt-4">
                <Button size="sm">
                  <Plus className="h-4 w-4" />
                  <span>新建商家</span>
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>门店名称</TableHead>
                    <TableHead>行业类目</TableHead>
                    <TableHead>城市 / 商圈</TableHead>
                    <TableHead>客单价定位</TableHead>
                    <TableHead>主营项目</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.items.map((merchant) => (
                    <TableRow key={merchant.id}>
                      <TableCell className="font-medium text-slate-900">
                        <Link
                          href={`/merchants/${merchant.id}`}
                          className="hover:underline"
                        >
                          {merchant.name}
                        </Link>
                        {merchant.contactName ? (
                          <div className="mt-0.5 text-xs font-normal text-slate-400">
                            联系人：{merchant.contactName}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        {INDUSTRY_LABEL_MAP[merchant.industry]}
                      </TableCell>
                      <TableCell>
                        {merchant.city}
                        {merchant.district ? ` · ${merchant.district}` : ""}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {PRICE_TIER_LABEL_MAP[merchant.priceTier]}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {merchant.coreServices.length > 0 ? (
                            merchant.coreServices.slice(0, 3).map((srv) => (
                              <Badge key={srv} variant="default">
                                {srv}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">未填写</span>
                          )}
                          {merchant.coreServices.length > 3 ? (
                            <Badge variant="muted">
                              +{merchant.coreServices.length - 3}
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <MerchantStatusBadge status={merchant.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/merchants/${merchant.id}`}
                            className="text-sm font-medium text-slate-700 hover:text-slate-900"
                          >
                            详情
                          </Link>
                          <Link
                            href={`/merchants/${merchant.id}/edit`}
                            className="text-sm font-medium text-slate-500 hover:text-slate-900"
                          >
                            编辑
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {result.totalPages > 1 ? (
                <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-600">
                  <span>
                    第 {result.page} / {result.totalPages} 页（共 {result.total} 条）
                  </span>
                  <div className="flex items-center gap-2">
                    {result.page > 1 ? (
                      <Link href={buildPageHref(result.page - 1)}>
                        <Button size="sm" variant="outline">
                          上一页
                        </Button>
                      </Link>
                    ) : (
                      <Button size="sm" variant="outline" disabled>
                        上一页
                      </Button>
                    )}
                    {result.page < result.totalPages ? (
                      <Link href={buildPageHref(result.page + 1)}>
                        <Button size="sm" variant="outline">
                          下一页
                        </Button>
                      </Link>
                    ) : (
                      <Button size="sm" variant="outline" disabled>
                        下一页
                      </Button>
                    )}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
