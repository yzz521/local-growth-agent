"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MerchantStatus } from "@prisma/client";
import { Archive, PauseCircle, Pencil, PlayCircle } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface MerchantDetailActionsProps {
  merchantId: string;
  currentStatus: MerchantStatus;
}

export function MerchantDetailActions({
  merchantId,
  currentStatus,
}: MerchantDetailActionsProps) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function updateStatus(nextStatus: MerchantStatus) {
    setErrorMessage(null);
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/merchants/${merchantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const body = (await response.json()) as {
        success: boolean;
        error?: { message?: string };
      };

      if (!response.ok || !body.success) {
        setErrorMessage(body.error?.message ?? "更新状态失败");
        return;
      }

      router.refresh();
    } catch {
      setErrorMessage("网络请求失败，请稍后重试");
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <Link href={`/merchants/${merchantId}/edit`}>
          <Button variant="outline">
            <Pencil className="h-4 w-4" />
            <span>编辑资料</span>
          </Button>
        </Link>

        {currentStatus !== MerchantStatus.ACTIVE ? (
          <Button
            variant="secondary"
            disabled={isUpdating}
            onClick={() => updateStatus(MerchantStatus.ACTIVE)}
          >
            <PlayCircle className="h-4 w-4" />
            <span>恢复运营</span>
          </Button>
        ) : (
          <Button
            variant="outline"
            disabled={isUpdating}
            onClick={() => updateStatus(MerchantStatus.PAUSED)}
          >
            <PauseCircle className="h-4 w-4" />
            <span>暂停运营</span>
          </Button>
        )}

        {currentStatus !== MerchantStatus.ARCHIVED ? (
          <Button
            variant="ghost"
            className="text-slate-500 hover:text-red-700 hover:bg-red-50"
            disabled={isUpdating}
            onClick={() => updateStatus(MerchantStatus.ARCHIVED)}
          >
            <Archive className="h-4 w-4" />
            <span>归档商家</span>
          </Button>
        ) : null}
      </div>

      {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
    </div>
  );
}
