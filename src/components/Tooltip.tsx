"use client";

import type { TooltipData } from "@/lib/types";

interface TooltipProps {
  tooltip: TooltipData;
}

export function Tooltip({ tooltip }: TooltipProps) {
  const pad = 16;
  const maxW = typeof window !== "undefined" ? window.innerWidth - 275 : tooltip.x + 16;
  const maxH = typeof window !== "undefined" ? window.innerHeight - 90 : tooltip.y + 14;
  const left = Math.max(pad, Math.min(maxW, tooltip.x + 16));
  const top = Math.max(pad, Math.min(maxH, tooltip.y + 14));

  return (
    <div
      className={`tooltip${tooltip.visible ? " visible" : ""}`}
      id="tooltip"
      style={{ left: `${left}px`, top: `${top}px` }}
    >
      {tooltip.kicker ? <div className="tt-k">{tooltip.kicker}</div> : null}
      <div className="tt-v">{tooltip.title}</div>
      {tooltip.subtitle ? <div className="tt-s">{tooltip.subtitle}</div> : null}
    </div>
  );
}
