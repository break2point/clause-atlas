import type { ComponentProps, ReactNode } from "react";

interface CardProps extends ComponentProps<"div"> {
  children: ReactNode;
  title?: string;
  badge?: string;
}

export function Card({
  children,
  title,
  badge,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`border border-neutral-200 bg-white flex flex-col font-mono shadow-xs ${className}`}
      {...props}
    >
      {(title || badge) && (
        <div className="flex items-center justify-between px-3 py-2 border-b border-neutral-200 text-[11px] text-neutral-700 uppercase tracking-wider bg-neutral-50">
          <span className="font-semibold">{title}</span>
          {badge && (
            <span className="text-[10px] text-neutral-500 font-normal">
              {badge}
            </span>
          )}
        </div>
      )}
      <div className="p-4 flex-1">{children}</div>
    </div>
  );
}
