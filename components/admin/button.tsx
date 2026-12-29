import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "accent";
type Size = "sm" | "md" | "lg";

export function buttonClasses(variant: Variant = "secondary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium transition focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50",
    size === "sm" && "min-h-9 px-3.5 text-sm",
    size === "md" && "min-h-10 px-4 text-sm",
    size === "lg" && "min-h-12 px-6 text-base",
    variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary/90",
    variant === "accent" && "bg-honey text-ink hover:bg-honey/85",
    variant === "secondary" && "border border-border bg-card text-foreground hover:bg-muted",
    variant === "ghost" && "text-foreground hover:bg-muted",
    variant === "danger" && "border border-terracotta/50 bg-card text-terracotta-ink hover:bg-terracotta/10",
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}
