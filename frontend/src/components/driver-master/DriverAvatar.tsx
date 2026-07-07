import { avatarColor } from "@/lib/driver-utils"

interface DriverAvatarProps {
  id: string
  initials: string
  size?: number
}

export function DriverAvatar({ id, initials, size = 34 }: DriverAvatarProps) {
  const c = avatarColor(id)
  return (
    <span
      className="inline-flex flex-shrink-0 items-center justify-center rounded-full font-extrabold tracking-[.02em]"
      style={{ width: size, height: size, background: c.bg, color: c.color, fontSize: size >= 44 ? 16 : 12.5 }}
    >
      {initials}
    </span>
  )
}
