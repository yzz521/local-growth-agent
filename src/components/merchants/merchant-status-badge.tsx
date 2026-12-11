import { MerchantStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL_MAP } from "@/modules/merchant/types";

const STATUS_VARIANT_MAP: Record<
  MerchantStatus,
  "success" | "warning" | "muted"
> = {
  ACTIVE: "success",
  PAUSED: "warning",
  ARCHIVED: "muted",
};

export function MerchantStatusBadge({ status }: { status: MerchantStatus }) {
  return (
    <Badge variant={STATUS_VARIANT_MAP[status]}>
      {STATUS_LABEL_MAP[status]}
    </Badge>
  );
}
