import type { VehicleType } from "@/types/vehicle"

interface VehicleTypeIconProps {
  type: VehicleType
  size?: number
  className?: string
}

export function VehicleTypeIcon({ type, size = 17, className }: VehicleTypeIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  }

  switch (type) {
    case "mini":
      return (
        <svg {...common}>
          <rect x="2" y="8" width="10" height="8" rx="1" />
          <path d="M12 11h4l3 3v2h-7z" />
          <circle cx="6" cy="18" r="1.6" />
          <circle cx="16" cy="18" r="1.6" />
        </svg>
      )
    case "flatbed":
      return (
        <svg {...common}>
          <path d="M2 14h13" />
          <rect x="16" y="8" width="4" height="6" rx="1" />
          <circle cx="6" cy="17.5" r="1.6" />
          <circle cx="16" cy="17.5" r="1.6" />
          <path d="M2 14V9" />
        </svg>
      )
    case "reefer":
      return (
        <svg {...common}>
          <rect x="2" y="7" width="11" height="9" rx="1" />
          <path d="M13 10h4l3 3v3h-7z" />
          <circle cx="6" cy="18.5" r="1.5" />
          <circle cx="16" cy="18.5" r="1.5" />
          <line x1="4.5" y1="10" x2="9" y2="10" />
          <line x1="4.5" y1="12.5" x2="9" y2="12.5" />
        </svg>
      )
    case "container":
      return (
        <svg {...common}>
          <rect x="1.5" y="8" width="15" height="8" rx="1" />
          <line x1="6" y1="8" x2="6" y2="16" />
          <line x1="10.5" y1="8" x2="10.5" y2="16" />
          <circle cx="6" cy="18.5" r="1.5" />
          <circle cx="13" cy="18.5" r="1.5" />
        </svg>
      )
    case "van":
      return (
        <svg {...common}>
          <path d="M2 15V8a1 1 0 0 1 1-1h9l5 4v4" />
          <path d="M2 15h16" />
          <circle cx="6" cy="18" r="1.6" />
          <circle cx="15" cy="18" r="1.6" />
        </svg>
      )
  }
}
