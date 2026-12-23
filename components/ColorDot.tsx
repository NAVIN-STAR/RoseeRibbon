import React from "react";

export const HAMPER_COLOR_HEX: Record<string, string> = {
  "Crimson Red": "#9E1B32",
  "Blush Pink": "#F4A6B8",
  "Cream White": "#FAF4E6",
  "Mint Green": "#8FD3B6",
  "Coral Rose": "#F27A6E",
};

interface ColorDotProps {
  hex?: string;
  isSelected?: boolean;
  size?: "sm" | "md";
}

export function ColorDot({ hex, isSelected = false, size = "sm" }: ColorDotProps) {
  if (!hex) return null;
  const dim = size === "md" ? "w-3 h-3" : "w-2.5 h-2.5";
  const ring = isSelected ? "border-white/70 ring-1 ring-black/15" : "border-black/25";
  return (
    <span
      aria-hidden="true"
      className={`${dim} rounded-full shrink-0 border inline-block ${ring}`}
      style={{ backgroundColor: hex }}
    />
  );
}
