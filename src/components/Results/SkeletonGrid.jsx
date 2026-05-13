import SkeletonCard from './SkeletonCard.jsx'

const PLACEHOLDER_COUNT = 4

/**
 * Grid of skeleton cards while recommendations load.
 */
export default function SkeletonGrid() {
  return (
    <div className="w-full space-y-6">
      <h3 className="font-display text-center text-xl font-semibold tracking-tight text-fashion-100 sm:text-2xl animate-pulse">
        Curating your perfect look...
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        {Array.from({ length: PLACEHOLDER_COUNT }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  )
}
