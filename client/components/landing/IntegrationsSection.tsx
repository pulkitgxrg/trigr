import { ArrowRight } from "lucide-react"
import { COLORS, GITHUB_URL } from "@/lib/constants"
import { INTEGRATIONS } from "@/lib/content"
import SectionLabel from "@/components/common/SectionLabel"
import Tile from "@/components/common/Tile"
import { GlowingEffect } from "@/components/ui/glowing-effect"

function GlowCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative rounded-[22px] border border-white/8 p-1.5">
      <GlowingEffect spread={40} glow disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
      <div className="relative flex h-full flex-col rounded-2xl bg-[#111211] p-6">{children}</div>
    </div>
  )
}

export default function IntegrationsSection() {
  return (
    <section id="integrations" className="scroll-mt-16">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionLabel n={4}>Integrations</SectionLabel>
        <div className="mt-10 grid gap-3 md:grid-cols-3">
          <GlowCard>
            <div className="flex h-full flex-col justify-between gap-8">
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
          </GlowCard>
          {INTEGRATIONS.map(({ icon: Icon, name, role, body, bg }) => (
            <GlowCard key={name}>
              <div className="flex items-center justify-between">
                <Tile bg={bg}>
                  <Icon className="h-5 w-5" stroke={1.6} />
                </Tile>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-neutral-400">{role}</span>
              </div>
              <p className="mt-6 text-[16px] font-medium">{name}</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-400">{body}</p>
            </GlowCard>
          ))}
        </div>
      </div>
    </section>
  )
}
