import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#FF1D58]/25 bg-[#FF1D58]/10 text-[#FF1D58]",
        pink: "border-[#FF1D58]/25 bg-[#FF1D58]/10 text-[#FF1D58]",
        lavender: "border-[#F75990]/35 bg-[#F75990]/12 text-[#c81e5a]",
        blue: "border-[#0049B7]/25 bg-[#0049B7]/10 text-[#0049B7]",
        purple: "border-[#0049B7]/25 bg-[#0049B7]/10 text-[#0049B7]",
        cyan: "border-[#00D0FF]/50 bg-[#00D0FF]/15 text-[#101828]",
        amber: "border-[#101828]/15 bg-[#FFF685] text-[#101828]",
        outline: "border-[#E5EAF2] bg-white text-[#101828]",
        muted: "border-[#E5EAF2] bg-[#F8FAFC] text-[#526078]",
        rose: "border-[#F75990]/35 bg-[#F75990]/15 text-[#b4184f]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
