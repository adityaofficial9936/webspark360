import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 select-none cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95",
  {
    variants: {
      variant: {
        default:
          "bg-ink text-paper hover:bg-[#262626] hover:-translate-y-0.5",
        secondary:
          "bg-stone-pill text-ink hover:bg-stone-hover hover:-translate-y-0.5",
        outline:
          "bg-paper text-ink border border-hairline hover:bg-stone-pill",
        light:
          "bg-paper text-ink hover:bg-stone-pill",
        "ghost-on-dark":
          "bg-transparent text-white border border-white/30 hover:bg-white/10",
        ghost:
          "bg-transparent text-ink hover:bg-stone-pill",
        destructive:
          "bg-danger text-white hover:opacity-90",
      },
      size: {
        default: "h-11 px-5 text-sm",
        sm: "h-10 px-4 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  children,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const classes = cn(buttonVariants({ variant, size, className }));
  if (asChild && React.isValidElement<{ className?: string }>(children)) {
    return React.cloneElement(children, {
      className: cn(classes, children.props.className),
    });
  }
  return (
    <ButtonPrimitive data-slot="button" className={classes} {...props}>
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
