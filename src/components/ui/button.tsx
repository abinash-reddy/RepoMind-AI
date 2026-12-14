import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0049B7]/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#FF1D58] text-white shadow-sm shadow-[#FF1D58]/20 hover:bg-[#e1164c] hover:shadow-md hover:shadow-[#FF1D58]/25 active:scale-[0.99]",
        secondary:
          "bg-[#0049B7] text-white shadow-sm shadow-[#0049B7]/20 hover:bg-[#003b96] active:scale-[0.99]",
        outline:
          "border border-[#E5EAF2] bg-white text-[#101828] hover:border-[#0049B7] hover:bg-[#F8FAFC] hover:text-[#0049B7]",
        ghost:
          "text-[#526078] hover:bg-[#F8FAFC] hover:text-[#101828]",
        info:
          "bg-[#00D0FF] text-[#101828] font-semibold hover:bg-[#00bce8]",
        highlight:
          "bg-[#FFF685] text-[#101828] font-semibold border border-[#101828]/10 hover:bg-[#fff25c]",
        link: "text-[#0049B7] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
