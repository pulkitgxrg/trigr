import SkeletonBlock from "./SkeletonBlock"

export default function LibraryRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-2 py-2">
      <SkeletonBlock tone="glass" className="h-9 w-9 rounded-full" />
      <div className="flex-1 space-y-1.5">
        <SkeletonBlock tone="glass" className="h-2.5 w-24 rounded" />
        <SkeletonBlock tone="glass" className="h-2 w-32 rounded bg-white/50" />
      </div>
    </div>
  )
}
