'use client';

import { CheckCircle2 } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === "Concluído") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-status-success/30 bg-status-success/10 px-2.5 py-0.5 text-xs font-semibold text-status-success">
        <CheckCircle2 className="h-3 w-3" />
        {status}
      </span>
    );
  }

  if (status === "Em Andamento") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-status-warning/30 bg-status-warning/10 px-2.5 py-0.5 text-xs font-semibold text-status-warning">
        <span className="h-1.5 w-1.5 rounded-full bg-status-warning" />
        {status}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-status-neutral/30 bg-status-neutral/10 px-2.5 py-0.5 text-xs font-semibold text-status-neutral">
      <span className="h-1.5 w-1.5 rounded-full bg-status-neutral" />
      {status}
    </span>
  );
}
