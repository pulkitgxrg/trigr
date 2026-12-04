import { COLORS } from "@/lib/constants"
import { HOW_IT_WORKS } from "@/lib/content"
import SectionLabel from "@/components/common/SectionLabel"
import TwoToneHeading from "@/components/common/TwoToneHeading"

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 border-b border-white/[0.06]">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-6 md:grid-cols-[1fr_1.1fr] md:gap-20">
        <div className="md:sticky md:top-28 md:self-start">
          <SectionLabel n={2}>How it works</SectionLabel>
          <TwoToneHeading
            lead="From request"
            muted="to result."
            className="mt-8 text-[36px] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[44px]"
          />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-neutral-400">
            Four services, each with one job. Here is what happens after something calls your webhook URL.
          </p>
        </div>
        <ol className="relative border-l border-white/10 pl-8">
          {HOW_IT_WORKS.map((s, i) => (
            <li key={s.kicker} className={i < HOW_IT_WORKS.length - 1 ? "pb-12" : ""}>
              <span
                className="absolute -left-[5px] mt-1.5 h-[9px] w-[9px] rounded-full ring-4 ring-[#0b0c0b]"
                style={{ background: i === 0 ? COLORS.lime : "rgba(255,255,255,.35)" }}
              />
              <p className="text-[12.5px] font-medium" style={{ color: COLORS.lime }}>{s.kicker}</p>
              <h3 className="mt-2 text-[22px] font-medium tracking-tight">{s.title}</h3>
              <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-neutral-400">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
