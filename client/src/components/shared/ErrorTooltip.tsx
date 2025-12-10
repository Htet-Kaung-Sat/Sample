"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState } from "react";

type ErrorTooltipProps = {
  error?: string;
  children: React.ReactNode;
};

export default function ErrorTooltip({ error, children }: ErrorTooltipProps) {
  const [isHover, setIsHover] = useState(false);
  const showTooltip = !!error && isHover;

  return (
    <Tooltip open={showTooltip}>
      <TooltipTrigger
        asChild
        onMouseEnter={() => setIsHover(true)}
        onMouseLeave={() => setIsHover(false)}
      >
        {children}
      </TooltipTrigger>

      {error && (
        <TooltipContent
          side="top"
          sideOffset={-5}
          align="end"
          className="
            backdrop-blur-md
            bg-[red]
            border border-[red]
            text-white
            font-bold
            px-3 py-1.5
            rounded-lg
            text-sm
            shadow-md
          "
        >
          {error}
        </TooltipContent>
      )}
    </Tooltip>
  );
}
