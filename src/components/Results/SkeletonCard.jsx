function ShimmerBlock({ className = '' }) {
  return (
    <div
      className={`skeleton-shimmer overflow-hidden rounded-md ${className}`}
      aria-hidden
    />
  )
}

/**
 * Placeholder layout matching ProductCard (rounded-2xl, padding, dark surface).
 */
export default function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-700/40 bg-slate-800/50 p-5 transition-all duration-200">
      <div className="space-y-3">
        <ShimmerBlock className="h-3 w-[60%]" />
        <ShimmerBlock className="h-[10px] w-[40%]" />
        <ShimmerBlock className="mt-1 h-20 w-full rounded-xl" />
        <div className="space-y-2 pt-1">
          <ShimmerBlock className="h-2 w-full" />
          <ShimmerBlock className="h-2 w-4/5" />
          <ShimmerBlock className="h-2 w-3/5" />
        </div>
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-16 animate-pulse rounded-full bg-slate-700/80" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-slate-700/80" />
        </div>
      </div>
    </div>
  )
}
