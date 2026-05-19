import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

const variants = {
  primary:   "bg-[#e94560] hover:bg-[#d63651] text-white shadow-[0_4px_12px_rgba(233,69,96,0.3)] hover:shadow-[0_4px_16px_rgba(233,69,96,0.45)]",
  secondary: "bg-[#16213e] hover:bg-[#1e2a4a] text-[#f8f9fa] border border-[#1e2a4a] hover:border-[#e94560]/30",
  danger:    "bg-red-600 hover:bg-red-500 text-white",
  ghost:     "bg-transparent hover:bg-[#16213e] text-[#94a3b8] hover:text-[#f8f9fa]",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`rounded-xl font-medium transition-all duration-200 ease-in-out disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#e94560] focus-visible:outline-offset-2 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
