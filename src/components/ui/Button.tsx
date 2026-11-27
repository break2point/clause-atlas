import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-black text-white border-black hover:bg-neutral-800 active:bg-neutral-900",
  secondary:
    "bg-white text-neutral-900 border-neutral-300 hover:border-black hover:bg-neutral-50 active:bg-neutral-100",
  ghost:
    "bg-transparent text-neutral-600 border-transparent hover:text-black hover:bg-neutral-200/50",
  danger:
    "bg-red-600 text-white border-red-600 hover:bg-red-700 active:bg-red-800",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "text-[11px] px-2.5 py-1",
  md: "text-xs px-3.5 py-1.5",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-mono uppercase tracking-wider border select-none cursor-pointer transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
