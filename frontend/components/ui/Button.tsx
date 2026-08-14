"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "ghost" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const base =
  "inline-flex items-center justify-center gap-2 text-[12px] font-semibold uppercase tracking-wider transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-sm";

const variants: Record<Variant, string> = {
  primary: "bg-signal text-void hover:bg-signal-bright active:bg-signal-dim",
  ghost: "bg-transparent text-grey-300 hover:text-ink hover:bg-elevated",
  outline: "bg-transparent text-grey-200 border border-line hover:border-grey-500 hover:text-ink",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "outline", className = "", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`${base} ${variants[variant]} ${className}`}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
