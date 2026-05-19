import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`bg-[#1a1a2e] border border-[#16213e] rounded-xl p-4 shadow-[0_4px_12px_rgba(0,0,0,0.15)] ${className}`}
    >
      {children}
    </div>
  );
}
