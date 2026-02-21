import type { Status } from "@/backend.d.ts";
import { STATUS_LABELS, STATUS_COLORS } from "@/utils/status";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const statusStr = typeof status === "string" ? status : Object.keys(status)[0];
  
  return (
    <Badge className={`${STATUS_COLORS[statusStr] || ""} ${className}`}>
      {STATUS_LABELS[statusStr] || statusStr}
    </Badge>
  );
}
