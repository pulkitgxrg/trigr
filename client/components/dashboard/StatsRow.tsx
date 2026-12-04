export default function StatsRow({ stats, loading }: { stats: { label: string; value: number }[]; loading: boolean }) {
  return (
    <section aria-label="Overview" className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-3xl border border-black/[0.04] bg-white px-5 py-4">
          <p className="text-[12px] text-neutral-500">{s.label}</p>
          {loading ? (
            <div className="mt-2 h-7 w-12 rounded-lg bg-neutral-100 shimmer" />
          ) : (
            <p className="mt-1 text-[26px] font-medium tabular-nums tracking-tight text-neutral-950">{s.value}</p>
          )}
        </div>
      ))}
    </section>
  )
}
