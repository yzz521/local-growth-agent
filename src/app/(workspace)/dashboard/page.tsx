import Link from "next/link";
import { ArrowRight, Plus, Store } from "lucide-react";
import { MerchantStatusBadge } from "@/components/merchants/merchant-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdminSession } from "@/modules/auth/guard";
import { getMerchantOverviewStats } from "@/modules/merchant/service";
import { INDUSTRY_LABEL_MAP } from "@/modules/merchant/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const sessionUser = await requireAdminSession();
  const stats = await getMerchantOverviewStats(sessionUser);

  const statCards = [
    { label: "管理商家总数", value: stats.total, hint: "当前账号下全部建档门店" },
    { label: "运营中商家", value: stats.active, hint: "处于正常代运营状态" },
    { label: "已暂停商家", value: stats.paused, hint: "暂缓投放或档期调整" },
    { label: "已归档商家", value: stats.archived, hint: "历史结束合作门店" },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            工作台概览
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            V0.1 基础运营工作台 · 管理美容美业及本地生活合作商家档案
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/merchants">
            <Button variant="outline">查看全部商家</Button>
          </Link>
          <Link href="/merchants/new">
            <Button>
              <Plus className="h-4 w-4" />
              <span>新建商家</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <div className="text-xs font-medium text-slate-500">
                {item.label}
              </div>
              <div className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                {item.value}
              </div>
              <div className="mt-1 text-xs text-slate-400">{item.hint}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>最近更新的商家</CardTitle>
            <CardDescription className="mt-1">
              按最近维护时间排序，最多展示 5 家门店
            </CardDescription>
          </div>
          <Link
            href="/merchants"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            <span>进入商家列表</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {stats.recentMerchants.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <Store className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900">
                暂无商家档案
              </p>
              <p className="mt-1 text-xs text-slate-500">
                先录入第一家美容美业门店资料，建立代运营工作台基础数据。
              </p>
              <Link href="/merchants/new" className="mt-4">
                <Button size="sm">
                  <Plus className="h-4 w-4" />
                  <span>录入第一家商家</span>
                </Button>
              </Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>门店名称</TableHead>
                  <TableHead>行业类目</TableHead>
                  <TableHead>所在城市 / 商圈</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentMerchants.map((merchant) => (
                  <TableRow key={merchant.id}>
                    <TableCell className="font-medium text-slate-900">
                      <Link
                        href={`/merchants/${merchant.id}`}
                        className="hover:underline"
                      >
                        {merchant.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {INDUSTRY_LABEL_MAP[merchant.industry]}
                    </TableCell>
                    <TableCell>
                      {merchant.city}
                      {merchant.district ? ` · ${merchant.district}` : ""}
                    </TableCell>
                    <TableCell>
                      <MerchantStatusBadge status={merchant.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/merchants/${merchant.id}`}
                        className="text-sm font-medium text-slate-700 hover:text-slate-900"
                      >
                        查看详情
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
