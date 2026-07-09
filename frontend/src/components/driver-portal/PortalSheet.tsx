import type { ReactNode } from "react"

interface PortalSheetProps {
  onClose: () => void
  children: ReactNode
}

export function PortalSheet({ onClose, children }: PortalSheetProps) {
  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[150] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in slide-in-from-bottom fixed bottom-0 left-1/2 z-[160] max-h-[92vh] w-full max-w-[480px] -translate-x-1/2 overflow-y-auto rounded-t-[22px] bg-white px-5 pt-2.5 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0_-10px_40px_rgba(8,12,20,.25)] duration-200">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#d5dae1]" />
        {children}
      </div>
    </>
  )
}
