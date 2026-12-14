import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-[#F8FAFC] border border-[#E5EAF2]/60",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
