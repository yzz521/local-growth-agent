import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2.5 text-slate-700">
            <FileQuestion className="h-5 w-5" />
            <CardTitle>页面或资源不存在（404）</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-600">
            您访问的页面地址无效，或对应商家档案不存在、无权访问。
          </p>
          <div className="flex items-center gap-3">
            <Link href="/merchants">
              <Button>前往商家管理</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">返回工作台</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
