import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function InfoBanner({
  icon,
  title,
  children,
  className,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dental-200 bg-gradient-to-r from-dental-50 to-brand-50 px-5 py-4",
        className
      )}
    >
      <div className="flex gap-3">
        {icon && <div className="shrink-0 text-dental-600">{icon}</div>}
        <div>
          <p className="font-display font-semibold text-slate-900">{title}</p>
          {children && (
            <div className="mt-1 text-sm text-slate-600">{children}</div>
          )}
        </div>
      </div>
    </div>
  );
}
