'use client';

import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accentClass?: string;
}

export function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accentClass = "text-primary-indigo bg-primary-indigo/10",
}: MetricCardProps) {
  return (
    <div className="rounded-sge-card border border-border-subtle bg-surface-elevated p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-status-neutral">
          {label}
        </span>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentClass}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-3 font-mono text-3xl font-bold text-canvas-light">
        {value}
      </div>
      {sublabel && (
        <p className="mt-1 text-xs text-status-neutral">{sublabel}</p>
      )}
    </div>
  );
}
