/**
 * Three inline dots with staggered bounce (0ms, 150ms, 300ms delays).
 * @param {{ className?: string }} props
 */
export default function LoadingDots({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 ${className}`}
      aria-hidden
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1.5 w-1.5 rounded-full bg-current animate-bounce"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </span>
  )
}
