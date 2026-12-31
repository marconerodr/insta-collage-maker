import React from 'react';
import { CollageLayout } from '../types';

interface LayoutIconProps {
  layout: CollageLayout;
  active?: boolean;
}

export const LayoutIcon: React.FC<LayoutIconProps> = ({ layout, active }) => {
  const viewW = 48;
  const viewH = 60;
  const gap = 2.5;

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className="h-11 w-9 shrink-0"
      aria-hidden="true"
    >
      {layout.cells.map((cell, idx) => {
        const eps = 0.002;
        const left = cell.x * viewW + (cell.x <= eps ? 0 : gap / 2);
        const right = (cell.x + cell.w) * viewW - (cell.x + cell.w >= 1 - eps ? 0 : gap / 2);
        const top = cell.y * viewH + (cell.y <= eps ? 0 : gap / 2);
        const bottom = (cell.y + cell.h) * viewH - (cell.y + cell.h >= 1 - eps ? 0 : gap / 2);

        return (
          <rect
            key={idx}
            x={left}
            y={top}
            width={Math.max(1, right - left)}
            height={Math.max(1, bottom - top)}
            rx={2}
            className={
              active
                ? 'fill-indigo-400/90 stroke-indigo-300/60'
                : 'fill-zinc-600/80 stroke-zinc-500/40'
            }
            strokeWidth={0.6}
          />
        );
      })}
    </svg>
  );
};
