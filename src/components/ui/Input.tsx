import type { ComponentProps } from "react";

interface InputProps extends ComponentProps<"input"> {
  prefixLabel?: string;
}

export function Input({ prefixLabel, className = "", ...props }: InputProps) {
  return (
    <div className="flex items-center border border-neutral-300 bg-white focus-within:border-black transition-colors font-mono">
      {prefixLabel && (
        <span className="px-3 py-1.5 text-xs text-neutral-600 border-r border-neutral-300 select-none uppercase bg-neutral-50 font-medium">
          {prefixLabel}
        </span>
      )}
      <input
        className={`w-full bg-transparent px-3 py-1.5 text-xs text-black placeholder-neutral-400 outline-none ${className}`}
        {...props}
      />
    </div>
  );
}
