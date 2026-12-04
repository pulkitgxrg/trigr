const BLOCK = "bg-neutral-100 shimmer"

export default function ZapCardSkeleton() {
  return (
    <div className="rounded-[28px] border border-black/[0.04] bg-white p-5" aria-hidden>
      <div className={`h-4 w-44 rounded-full ${BLOCK}`} />
      <div className={`mt-2 h-3 w-28 rounded-full ${BLOCK}`} />
      <div className="mt-5 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-1.5">
            {i > 0 && <div className="h-px w-[22px] bg-neutral-100" />}
            <div className={`h-10 w-10 rounded-[14px] ${BLOCK}`} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-1.5">
        <div className={`h-6 w-24 rounded-full ${BLOCK}`} />
        <div className={`h-6 w-20 rounded-full ${BLOCK}`} />
      </div>
    </div>
  )
}
