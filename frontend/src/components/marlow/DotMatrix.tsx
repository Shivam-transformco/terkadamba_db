"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";

/* 5×7 stitch font */
const FONT: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ".": ["0", "0", "0", "0", "0", "0", "1"],
  ",": ["00", "00", "00", "00", "00", "01", "10"],
  ":": ["0", "0", "1", "0", "1", "0", "0"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "₹": ["01110", "10001", "11111", "10000", "11111", "10000", "10000"],
  " ": ["00", "00", "00", "00", "00", "00", "00"],
};

export function DotMatrix({
  text,
  dot = 3.1,
  pitch = 7,
  className,
  scramble = true,
}: {
  text: string;
  dot?: number;
  pitch?: number;
  className?: string;
  scramble?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });

  let x = 0;
  const cells: { cx: number; cy: number }[] = [];
  for (const ch of text) {
    const g = FONT[ch] ?? FONT[" "];
    const w = g[0].length;
    g.forEach((row, r) =>
      [...row].forEach((bit, c) => {
        if (bit === "1")
          cells.push({
            cx: +((x + c) * pitch + pitch / 2).toFixed(2),
            cy: +(r * pitch + pitch / 2).toFixed(2),
          });
      }),
    );
    x += w + 1;
  }
  const width = +Math.max(0, (x - 1) * pitch).toFixed(2);
  const height = +(7 * pitch).toFixed(2);
  const r2 = +(dot * 0.92).toFixed(2);
  const sw = +Math.max(1.1, dot * 0.62).toFixed(2);

  return (
    <svg
      key={scramble ? text : undefined}
      ref={ref}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={text}
      data-sew={scramble ? (inView ? "go" : "wait") : undefined}
    >
      {cells.map((c, i) => (
        <g
          key={i}
          stroke="currentColor"
          strokeWidth={sw}
          strokeLinecap="round"
          className={scramble ? "stitch" : undefined}
          style={
            scramble
              ? ({ "--d": `${Math.round(c.cx * 2.2 + c.cy * 0.6)}ms` } as React.CSSProperties)
              : undefined
          }
        >
          <line
            x1={+(c.cx - r2).toFixed(2)}
            y1={+(c.cy - r2).toFixed(2)}
            x2={+(c.cx + r2).toFixed(2)}
            y2={+(c.cy + r2).toFixed(2)}
            pathLength={1}
          />
          <line
            x1={+(c.cx + r2).toFixed(2)}
            y1={+(c.cy - r2).toFixed(2)}
            x2={+(c.cx - r2).toFixed(2)}
            y2={+(c.cy + r2).toFixed(2)}
            pathLength={1}
          />
        </g>
      ))}
    </svg>
  );
}
