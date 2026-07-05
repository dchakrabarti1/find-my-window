import type { ButtonHTMLAttributes } from "react";

type CustomButtonProps = {
  variant?: "primary" | "secondary";
  isLoading?: boolean;
  loadingText?: string;
};

type ButtonProps = CustomButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CustomButtonProps>;

export function Button({
  variant = "primary",
  isLoading = false,
  loadingText = "Loading...",
  className = "",
  children,
  disabled,
  type = "button",
  ...domProps
}: ButtonProps) {
  const base =
    "inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary:
      "border border-border bg-card text-foreground hover:bg-background",
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...domProps}
    >
      {isLoading ? loadingText : children}
    </button>
  );
}
