import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";
type ButtonSize = "default" | "sm" | "lg" | "icon";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
  className?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  default: "btn-default",
  destructive: "btn-destructive",
  outline: "btn-outline",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  link: "btn-link",
};

const sizeClasses: Record<ButtonSize, string> = {
  default: "btn-size-default",
  sm: "btn-size-sm",
  lg: "btn-size-lg",
  icon: "btn-size-icon",
};

export function Button({
  variant = "default",
  size = "default",
  asChild = false,
  className = "",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const classes =
    `btn ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim();

  return <Comp className={classes} {...props} />;
}
