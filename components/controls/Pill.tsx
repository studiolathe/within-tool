"use client";

import { type ButtonHTMLAttributes } from "react";

interface PillProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  primary?: boolean;
}

export function Pill({ active, primary, className = "", children, ...rest }: PillProps) {
  const cls = ["pill", primary ? "primary" : "", active ? "active" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
