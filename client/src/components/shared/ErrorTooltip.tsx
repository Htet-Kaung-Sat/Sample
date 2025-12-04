"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffect, useState } from "react";

type ErrorTooltipProps = {
  error?: string;
  children: React.ReactNode;
};

export default function ErrorTooltip({ error, children }: ErrorTooltipProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  useEffect(() => {
    if (error) {
      setShowTooltip(true);

      const timer = setTimeout(() => {
        setShowTooltip(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [error]);

  return (
    <Tooltip open={showTooltip || undefined}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>

      {error && (
        <TooltipContent
          side="top"
          className="bg-red-500 text-white text-xs px-3 py-1 rounded"
        >
          {error}
        </TooltipContent>
      )}
    </Tooltip>
  );
}
