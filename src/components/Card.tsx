import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function Card({
  children,
  className = "",
  hover = false,
}: CardProps) {
  // If a custom background is supplied, don't force bg-white.
  const hasCustomBackground = /(?:^|\s)bg-\S+/.test(className);

  return (
    <div
      className={`
        rounded-2xl
        border
        border-navy-100
        shadow-card
        ${hasCustomBackground ? "" : "bg-white"}
        ${
          hover
            ? "transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
            : ""
        }
        ${className}
      `}>
      {children}
    </div>
  );
}
