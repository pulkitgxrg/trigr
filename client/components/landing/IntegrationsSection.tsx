import { ArrowRight } from "lucide-react"
import { COLORS, GITHUB_URL } from "@/lib/constants"
import { INTEGRATIONS } from "@/lib/content"
import SectionLabel from "@/components/common/SectionLabel"
import Tile from "@/components/common/Tile"

export default function IntegrationsSection() {
  return (
    <section id="integrations" className="scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionLabel n={4}>Integrations</SectionLabel>
        <div className="mt-10 grid gap-px overflow-hidden rounded-[24px] bg-white/[0.08] md:grid-cols-4">
          <div className="flex flex-col justify-between gap-8 p-6" style={{ background: COLORS.ink }}>
            <p className="text-[18px] font-medium leading-snug tracking-tight">What you can connect today.</p>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-neutral-950 transition-transform active:scale-[0.98]"
              style={{ background: COLORS.lime }}
            >
              Add your own <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
          {INTEGRATIONS.map(({ icon: Icon, name, role, body, bg }) => (
            <div key={name} className="bg-[#0b0c0b] p-6 transition-colors hover:bg-[#111211]">
              <div className="flex items-center justify-between">
                <Tile bg={bg}>
                  <Icon className="h-5 w-5" stroke={1.6} />
                </Tile>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-neutral-400">{role}</span>
              </div>
              <p className="mt-6 text-[16px] font-medium">{name}</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-400">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
