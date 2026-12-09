export const ORDER_STATUS_META: Record<
  string,
  { label: string; variant: "default" | "brand" | "success" | "warning" | "danger" | "accent" }
> = {
  PENDING: { label: "Pending", variant: "warning" },
  CONFIRMED: { label: "Confirmed", variant: "brand" },
  PROCESSING: { label: "Processing", variant: "brand" },
  READY_FOR_DISPATCH: { label: "Ready for dispatch", variant: "accent" },
  DISPATCHED: { label: "Dispatched", variant: "accent" },
  DELIVERED: { label: "Delivered", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "danger" },
  RETURNED: { label: "Returned", variant: "danger" },
};

export const PAYMENT_STATUS_META: Record<
  string,
  { label: string; variant: "default" | "brand" | "success" | "warning" | "danger" | "accent" }
> = {
  PENDING: { label: "Pending", variant: "warning" },
  PAID: { label: "Paid", variant: "success" },
  FAILED: { label: "Failed", variant: "danger" },
  REFUNDED: { label: "Refunded", variant: "default" },
  PARTIALLY_REFUNDED: { label: "Partially refunded", variant: "default" },
  INITIATED: { label: "Initiated", variant: "warning" },
  SUCCESSFUL: { label: "Successful", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "danger" },
};

export const PRESCRIPTION_STATUS_META: Record<
  string,
  { label: string; variant: "default" | "brand" | "success" | "warning" | "danger" | "accent" }
> = {
  SUBMITTED: { label: "Submitted", variant: "warning" },
  UNDER_REVIEW: { label: "Under review", variant: "brand" },
  ADDITIONAL_INFO_REQUIRED: { label: "More info required", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  REJECTED: { label: "Rejected", variant: "danger" },
  EXPIRED: { label: "Expired", variant: "default" },
};

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DISPATCH",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
] as const;
