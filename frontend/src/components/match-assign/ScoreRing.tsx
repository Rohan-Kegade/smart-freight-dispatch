import type { ReactNode } from "react"
import { scoreColor } from "@/lib/match-utils"

interface ScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
  children?: ReactNode
}

export function ScoreRing({ score, size = 58, strokeWidth = 6, children }: ScoreRingProps) {
  const r = (size - strokeWidth) / 2
  const c = 2 * Math.PI * r
  const color = scoreColor(score)
  const center = size / 2

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={center} cy={center} r={r} fill="none" stroke="var(--status-grey-bg)" strokeWidth={strokeWidth} />
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${(c * score) / 100} ${c}`}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">{children}</div>
    </div>
  )
}
