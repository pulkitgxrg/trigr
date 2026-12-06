import { COLORS } from "@/lib/constants"
import { AUTH_PANEL_STEPS } from "@/lib/content"
import DarkGrid from "@/components/common/DarkGrid"
import TwoToneHeading from "@/components/common/TwoToneHeading"

const dotColor = (done: boolean) => (done ? COLORS.lime : "rgba(255,255,255,.3)")

export default function AuthPanel() {
  return (
    <aside aria-hidden className="relative hidden flex-1 overflow-hidden p-3 lg:block" style={{ background: COLORS.ink }}>
      <DarkGrid size={64} mask="radial-gradient(ellipse 70% 60% at 50% 45%, #000 20%, transparent 75%)" className="opacity-70" />
      <div
        className="absolute left-1/2 top-[42%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${COLORS.lime}33, transparent 65%)` }}
      />
      <div className="relative flex h-full flex-col justify-between p-10 text-white">
        <div className="mx-auto mt-[12vh] flex w-full max-w-[340px] flex-col items-stretch gap-3">
          {AUTH_PANEL_STEPS.map(({ icon: Icon, title, sub, done }, i) => (
            <div key={title}>
              {i > 0 && <div className="mx-auto h-6 w-px" style={{ background: done ? COLORS.lime : "rgba(255,255,255,.2)" }} />}
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3" style={{ background: COLORS.inkRaised }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06]">
                  <Icon className="h-[18px] w-[18px]" stroke={1.6} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium">{title}</p>
                  <p className="truncate text-[12px] text-neutral-500">{sub}</p>
                </div>
                <span className="h-2 w-2 rounded-full" style={{ background: dotColor(done) }} />
              </div>
            </div>
          ))}
        </div>
        <div>
          <TwoToneHeading
            as="p"
            lead="One event in."
            muted="Every step handled."
            className="text-[30px] font-medium leading-[1.1] tracking-[-0.03em]"
          />
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-neutral-400">
            Catch a webhook, then send an email, post to Slack or Discord, or call an API, in order, filled with fields from the payload.
          </p>
        </div>
      </div>
    </aside>
  )
}
