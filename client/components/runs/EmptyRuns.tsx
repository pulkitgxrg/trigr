export default function EmptyRuns() {
  return (
    <div className="rounded-[28px] border border-dashed border-neutral-300 bg-white/40 px-6 py-16 text-center">
      <h2 className="text-[16px] font-medium tracking-tight text-neutral-900">No runs yet</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-neutral-500">
        Send a request to this workflow&apos;s webhook URL. Each run shows up here with the result of every step.
      </p>
    </div>
  )
}
