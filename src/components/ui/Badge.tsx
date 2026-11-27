import type { ComponentProps } from "react";

type BadgeTone = "emerald" | "amber" | "red" | "neutral";

interface BadgeProps extends ComponentProps<"span"> {
  tone?: BadgeTone;
  pulse?: boolean;
}

const dotTones: Record<BadgeTone, string> = {
  emerald: "bg-emerald-600",
  amber: "bg-amber-600",
  red: "bg-red-600",
  neutral: "bg-neutral-500",
};

export function Badge({
  children,
  tone = "neutral",
  pulse = false,
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-neutral-700 font-semibold ${className}`}
      {...props}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${dotTones[tone]} ${
          pulse ? "animate-pulse" : ""
        }`}
      />
      {children}
    </span>
  );
}
