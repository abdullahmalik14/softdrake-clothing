import { cn } from "@/lib/utils";
import { STATUS_LABEL, type OrderStatusValue } from "@/lib/order-status";

const TONE: Record<OrderStatusValue, string> = {
  PENDING: "bg-[#F3E1C1] text-[#6A4A1F]",
  CONFIRMED: "bg-[#DDE6DC] text-[#1E3B2F]",
  PACKED: "bg-[#E4E0D2] text-[#3E5C4E]",
  SHIPPED: "bg-[#1E3B2F] text-[#F4ECD8]",
  OUT_FOR_DELIVERY: "bg-[#F0D3C4] text-[#8C3B24]",
  DELIVERED: "bg-[#1E3B2F] text-[#F4ECD8]",
  CANCELLED: "bg-[#E8D4CE] text-[#7A3A32]",
  RETURNED: "bg-[#E6E0D4] text-[#5C5448]",
};

export function StatusBadge({ status }: { status: OrderStatusValue }) {
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]", TONE[status])}>
      {STATUS_LABEL[status]}
    </span>
  );
}
