interface ToastProps {
  message: string
  actionLabel?: string
  onAction?: () => void
}

export function Toast({ message, actionLabel, onAction }: ToastProps) {
  if (!message) return null

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 fixed bottom-6 left-1/2 z-[200] flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-[10px] bg-[var(--pill-dark-bg)] px-4.5 py-2.5 text-[13px] font-medium text-[#f1f5f9] shadow-[0_10px_30px_rgba(0,0,0,.25)] duration-200 dark:border dark:border-white/10">
      <span className="size-[7px] flex-shrink-0 rounded-full bg-[#4ade80]" />
      <span className="overflow-hidden text-ellipsis whitespace-nowrap">{message}</span>
      {actionLabel && (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            onAction?.()
          }}
          className="ml-1 flex-shrink-0 font-bold whitespace-nowrap text-[#93c5fd]"
        >
          {actionLabel}
        </a>
      )}
    </div>
  )
}
