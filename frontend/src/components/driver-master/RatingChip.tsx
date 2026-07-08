interface RatingChipProps {
  rating: number | string
  size?: number
}

export function RatingChip({ rating, size = 14 }: RatingChipProps) {
  const value = typeof rating === "number" ? rating.toFixed(1) : rating
  return (
    <span className="inline-flex items-center gap-[5px]">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="#f5b301" stroke="none">
        <path d="M12 2l2.9 6.3 6.9.7-5.1 4.7 1.4 6.8L12 17.8 5.9 20.5l1.4-6.8L2.2 9l6.9-.7z" />
      </svg>
      <span className="font-mono text-[12.5px] font-semibold text-[var(--text-body)]">{value}</span>
    </span>
  )
}
