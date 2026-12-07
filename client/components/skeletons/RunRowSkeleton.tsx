import SkeletonBlock from "./SkeletonBlock"

const BARS = [0, 1, 2]

export default function RunRowSkeleton() {
  return (
    <li className="flex items-center gap-3 rounded-[22px] border border-black/[0.04] bg-white px-4 py-3.5 sm:px-5" aria-hidden>
      <SkeletonBlock className="h-6 w-24 rounded-full" />
      <SkeletonBlock className="h-3.5 w-32 rounded-full" />
      <span className="ml-auto hidden gap-1 sm:flex">
        {BARS.map((i) => (
          <SkeletonBlock key={i} className="h-2 w-6 rounded-full" />
        ))}
      </span>
    </li>
  )
}
