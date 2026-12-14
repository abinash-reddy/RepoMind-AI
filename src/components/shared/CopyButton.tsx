"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

export function CopyButton({ value, label = "Copy", className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: value.length > 52 ? `${value.slice(0, 52)}...` : value,
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
      setCopied(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className={cn(
        "h-8 px-2.5 text-xs font-medium border-[#E5EAF2] bg-white hover:bg-[#F8FAFC] hover:text-[#0049B7] hover:border-[#0049B7]",
        copied && "border-[#FF1D58]/40 bg-[#FF1D58]/10 text-[#FF1D58]",
        className
      )}
      aria-label={copied ? "Copied to clipboard" : `Copy ${label}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#FF1D58]" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-[#526078]" />
          <span>{label}</span>
        </>
      )}
    </Button>
  );
}
