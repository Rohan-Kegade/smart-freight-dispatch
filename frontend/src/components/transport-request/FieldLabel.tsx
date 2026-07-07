interface FieldLabelProps {
  label: string
  optional?: boolean
  aiFilled?: boolean
  needsVerify?: boolean
}

export function FieldLabel({ label, optional, aiFilled, needsVerify }: FieldLabelProps) {
  return (
    <label className="mb-1.5 flex flex-wrap items-center gap-[7px] text-xs font-semibold text-[#475467]">
      {label}
      {optional && <span className="text-[11px] font-medium text-[#b0b7c3]">optional</span>}
      {aiFilled && (
        <span className="inline-flex items-center gap-[3px] rounded-full bg-[#eef0fe] px-[7px] py-0.5 text-[10px] font-bold text-[#4f46e5]">
          AI-filled
        </span>
      )}
      {needsVerify && (
        <span className="inline-flex items-center gap-[3px] rounded-full bg-[#fbf1e0] px-[7px] py-0.5 text-[10px] font-bold text-[#b45309]">
          Please verify
        </span>
      )}
    </label>
  )
}
