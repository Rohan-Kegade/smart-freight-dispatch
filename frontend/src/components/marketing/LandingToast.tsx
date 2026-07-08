interface LandingToastProps {
  message: string
}

export function LandingToast({ message }: LandingToastProps) {
  if (!message) return null

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 fixed bottom-6 left-1/2 z-[300] flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-[10px] bg-[#111826] px-4.5 py-2.5 text-[13px] font-medium text-[#f1f5f9] shadow-[0_10px_30px_rgba(0,0,0,.28)] duration-200">
      <span className="size-[7px] flex-shrink-0 rounded-full bg-[#4ade80]" />
      <span className="overflow-hidden text-ellipsis whitespace-nowrap">{message}</span>
    </div>
  )
}
