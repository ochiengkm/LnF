import { Badge } from "@/components/ui/badge";
import type { DocumentStatus } from "@/types";

const statusMap: Record<DocumentStatus, { label: string; variant: "found" | "pending" | "delivered" | "returned" | "picked_up" | "lost" }> = {
  FOUND: { label: "Found", variant: "found" },
  PENDING: { label: "Pending", variant: "pending" },
  DELIVERED: { label: "Delivered", variant: "delivered" },
  RETURNED: { label: "Returned", variant: "returned" },
  PICKED_UP: { label: "Picked Up", variant: "picked_up" },
  LOST: { label: "Lost", variant: "lost" },
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const { label, variant } = statusMap[status] ?? { label: status, variant: "pending" };
  return <Badge variant={variant}>{label}</Badge>;
}
