export { CourseCard } from "./CourseCard";

import type { ReactNode } from "react";

export function Badge({ children, variant = "default", className = "" }: { children: ReactNode; variant?: "default" | "secondary" | "green" | "red" | "yellow" | "blue"; className?: string }) {
  const styles = {
    default: "bg-gray-800 text-white",
    secondary: "bg-gray-100 text-gray-700",
    green: "bg-emerald-100 text-emerald-700",
    red: "bg-red-100 text-red-600",
    yellow: "bg-amber-100 text-amber-700",
    blue: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function Button({ children, onClick, className = "", disabled = false, variant = "default" }: { children: ReactNode; onClick?: () => void; className?: string; disabled?: boolean; variant?: "default" | "outline" | "destructive" }) {
  const styles = {
    default: "bg-gray-800 text-white hover:bg-gray-700",
    outline: "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
    destructive: "bg-red-500 text-white hover:bg-red-600",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-all disabled:opacity-40 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-800" />
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="py-20 text-center">
      <p className="text-red-500">{message}</p>
      {onRetry && <Button onClick={onRetry} className="mt-4">Retry</Button>}
    </div>
  );
}
