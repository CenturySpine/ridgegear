import type { CSSProperties } from "react";

export interface IconProps {
  name: string;
  size?: number;
  weight?: "regular" | "fill";
  color?: string;
  className?: string;
  style?: CSSProperties;
}

export function Icon({ name, size = 20, weight = "regular", color, className = "", style }: IconProps) {
  const cls = weight === "regular" ? "ph" : `ph-${weight}`;
  return (
    <i
      className={`${cls} ph-${name} ${className}`}
      style={{ fontSize: size, color: color || "currentColor", lineHeight: 1, display: "inline-block", ...style }}
      aria-hidden="true"
    />
  );
}
