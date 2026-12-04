import SectionLabel from "@/components/common/SectionLabel"
import TwoToneHeading from "@/components/common/TwoToneHeading"

export default function SectionIntro({
  n,
  label,
  lead,
  muted,
  body,
}: {
  n: number
  label: string
  lead: string
  muted: string
  body: string
}) {
  return (
    <>
      <SectionLabel n={n}>{label}</SectionLabel>
      <div className="mt-8 grid gap-8 md:grid-cols-2 md:items-end">
        <TwoToneHeading
          lead={lead}
          muted={muted}
          className="text-[36px] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[48px]"
        />
        <p className="max-w-md text-[16px] leading-relaxed text-neutral-400 md:justify-self-end">{body}</p>
      </div>
    </>
  )
}
