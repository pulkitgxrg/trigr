import { APP_NAME, COLORS } from "@/lib/constants"
import { MOBILE_FLOW } from "@/lib/content"
import DarkGrid from "@/components/common/DarkGrid"
import HubDiagram from "./HubDiagram"
import SectionIntro from "./SectionIntro"

export default function AboutSection() {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06]">
      <DarkGrid />
      <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
        <SectionIntro
          n={1}
          label={`About ${APP_NAME}`}
          lead="One event in."
          muted="Every step handled."
          body={`${APP_NAME} catches the event, queues the run, and works through your actions one by one, so the request returns quickly and each step runs on its own.`}
        />
        <div className="mt-16 hidden md:block">
          <HubDiagram />
        </div>
        <ol className="mt-12 space-y-2 md:hidden">
          {MOBILE_FLOW.map((t, i) => (
            <li key={t} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[14px]">
              <span className="h-2 w-2 rounded-full" style={{ background: i === 1 ? "#fff" : COLORS.lime }} />
              {t}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
