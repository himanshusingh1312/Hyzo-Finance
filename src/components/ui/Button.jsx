import Link from "next/link";

const VARIANTS = {
  primary:
    "border-transparent bg-zinc-900 text-white shadow-sm hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200",
  secondary:
    "border-black/10 bg-white text-zinc-700 shadow-sm hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800",
  ghost:
    "border-transparent bg-transparent text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10",
  danger:
    "border-transparent bg-transparent text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20",
};

const SIZES = {
  sm: "min-h-[32px] gap-1.5 px-2.5 text-xs",
  md: "min-h-[38px] gap-2 px-3.5 text-sm",
  lg: "min-h-[44px] gap-2 px-5 text-sm",
};

export function buttonClass({ variant = "secondary", size = "md", className = "" } = {}) {
  return [
    "inline-flex items-center justify-center rounded-lg border font-medium transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export default function Button({ variant = "secondary", size = "md", className = "", ...props }) {
  return <button className={buttonClass({ variant, size, className })} {...props} />;
}

export function LinkButton({ variant = "secondary", size = "md", className = "", ...props }) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
