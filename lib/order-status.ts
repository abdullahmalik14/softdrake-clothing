export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const FLOW: OrderStatusValue[] = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

export const STATUS_LABEL: Record<OrderStatusValue, string> = {
  PENDING: "Order placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Dispatched",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

export const STATUS_HINT: Record<OrderStatusValue, string> = {
  PENDING: "We received your order and will call to confirm it.",
  CONFIRMED: "Your order is confirmed and queued for packing.",
  PACKED: "Your items are packed and ready for the courier.",
  SHIPPED: "Handed to the courier. Track it with the details below.",
  OUT_FOR_DELIVERY: "The rider is on the way. Keep cash ready.",
  DELIVERED: "Delivered. Enjoy your winter pieces!",
  CANCELLED: "This order was cancelled.",
  RETURNED: "This order was returned.",
};

export const STATUS_TONE: Record<OrderStatusValue, string> = {
  PENDING: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-sky-100 text-sky-900",
  PACKED: "bg-indigo-100 text-indigo-900",
  SHIPPED: "bg-violet-100 text-violet-900",
  OUT_FOR_DELIVERY: "bg-orange-100 text-orange-900",
  DELIVERED: "bg-emerald-100 text-emerald-900",
  CANCELLED: "bg-rose-100 text-rose-900",
  RETURNED: "bg-stone-200 text-stone-800",
};

export function isStatus(v: string): v is OrderStatusValue {
  return (ORDER_STATUSES as readonly string[]).includes(v);
}
