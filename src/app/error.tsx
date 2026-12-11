"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2.5 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            <CardTitle>页面加载出现异常</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-600">
            {error.message || "系统处理请求时发生意外错误，请尝试刷新或返回工作台首页。"}
          </p>
          <div className="flex items-center gap-3">
            <Button onClick={reset}>重新加载</Button>
            <Link href="/dashboard">
              <Button variant="outline">返回工作台</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
