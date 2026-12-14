"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

export function CopyButton({ value, label = "Copy", className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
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
        "h-8 px-2.5 text-xs font-medium border-slate-200 bg-white hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200",
        copied && "border-indigo-300 bg-indigo-50 text-indigo-700",
        className
      )}
      aria-label={copied ? "Copied to clipboard" : `Copy ${label}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-indigo-600" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-slate-500" />
          <span>{label}</span>
        </>
      )}
    </Button>
  );
}
