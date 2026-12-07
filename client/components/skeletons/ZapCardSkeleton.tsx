import SkeletonBlock from "./SkeletonBlock"

const STEPS = [0, 1, 2]

export default function ZapCardSkeleton() {
  return (
    <div className="rounded-[28px] border border-black/[0.04] bg-white p-5" aria-hidden>
      <SkeletonBlock className="h-4 w-44 rounded-full" />
      <SkeletonBlock className="mt-2 h-3 w-28 rounded-full" />
      <div className="mt-5 flex items-center gap-1.5">
        {STEPS.map((i) => (
          <div key={i} className="flex items-center gap-1.5">
            {i > 0 && <div className="h-px w-[22px] bg-neutral-100" />}
            <SkeletonBlock className="h-10 w-10 rounded-[14px]" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-1.5">
        <SkeletonBlock className="h-6 w-24 rounded-full" />
        <SkeletonBlock className="h-6 w-20 rounded-full" />
      </div>
    </div>
  )
}
