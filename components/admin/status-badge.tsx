import { Badge } from "@/components/ui/card";
import { STATUS_LABEL, STATUS_TONE, type OrderStatusValue } from "@/lib/order-status";

export function StatusBadge({ status }: { status: OrderStatusValue }) {
  return <Badge className={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>;
}
