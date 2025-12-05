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
  const [isFocused, setIsFocused] = useState(false);
  const [isHover, setIsHover] = useState(false);
  const showTooltip = !!error && (isFocused || isHover);

  return (
    <Tooltip open={showTooltip}>
      <TooltipTrigger
        asChild
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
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
            bg-[rgba(255,99,71,0.6)]
            border border-[rgba(255,99,71,0.8)]
            text-black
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
