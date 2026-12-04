export default function SectionLabel({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 text-[13px] text-neutral-400">
      <span className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-white/10 text-[11px] font-medium tabular-nums text-neutral-300">
        {n}
      </span>
      {children}
    </p>
  )
}
