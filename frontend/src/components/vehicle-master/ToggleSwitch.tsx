import { cn } from "@/lib/utils"

interface ToggleSwitchProps {
  on: boolean
  onToggle: () => void
}

export function ToggleSwitch({ on, onToggle }: ToggleSwitchProps) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "relative h-6 w-[42px] flex-shrink-0 rounded-full border-none transition-colors",
        on ? "bg-[var(--status-blue-dot)]" : "bg-[var(--border-default)]"
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] size-[18px] rounded-full bg-[var(--surface-card)] shadow-[0_1px_3px_rgba(0,0,0,.25)] transition-[left]",
          on ? "left-[21px]" : "left-[3px]"
        )}
      />
    </button>
  )
}
