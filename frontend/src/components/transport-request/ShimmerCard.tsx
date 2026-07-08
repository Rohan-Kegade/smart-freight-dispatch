const shimmerClass = "rounded-md bg-[length:800px_100%] bg-gradient-to-r from-[var(--border-subtle)] via-[var(--surface-page)] to-[var(--border-subtle)] [animation:shimmer_1.2s_infinite_linear]"

export function ShimmerCard() {
  return (
    <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className={`${shimmerClass} h-4 w-[180px]`} />
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={i % 3 === 0 ? "col-span-full" : ""}>
            <div className={`${shimmerClass} mb-2 h-2.5 w-[90px]`} />
            <div className={`${shimmerClass} h-10`} />
          </div>
        ))}
      </div>
    </div>
  )
}
