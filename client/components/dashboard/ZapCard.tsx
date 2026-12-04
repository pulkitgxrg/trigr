import { COLORS } from "@/lib/constants"
import { prettyName, tintFor } from "@/lib/format"
import { hookUrl, isWebhookZap, zapSteps, zapTitle } from "@/lib/zaps"
import type { Zap } from "@/lib/types"
import AppImage from "@/components/common/AppImage"
import ArrowConnector from "@/components/common/ArrowConnector"
import Tile from "@/components/common/Tile"
import CopyButton from "./CopyButton"

const TILE = 40

function WebhookRow({ url }: { url: string }) {
  return (
    <div className="mt-5 flex items-center gap-2 rounded-2xl py-1.5 pl-3.5 pr-1.5" style={{ background: COLORS.mint }}>
      <span className="shrink-0 text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">Hook</span>
      <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-neutral-700" title={url}>
        {url}
      </code>
      <CopyButton value={url} label="Webhook URL" />
    </div>
  )
}

export default function ZapCard({ zap }: { zap: Zap }) {
  const steps = zapSteps(zap)

  return (
    <article className="group flex flex-col rounded-[28px] border border-black/[0.04] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-shadow duration-300 hover:shadow-[0_16px_40px_-24px_rgba(0,0,0,0.25)]">
      <div className="min-w-0">
        <h3 className="truncate text-[15px] font-medium tracking-tight text-neutral-900">{zapTitle(zap)}</h3>
        <p className="mt-0.5 text-[12.5px] text-neutral-500">
          <span className="tabular-nums">{steps.length}</span> steps · ID{" "}
          <span className="font-mono text-[11.5px]">{zap.id.slice(0, 8)}</span>
        </p>
      </div>

      <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
        {steps.map((app, i) => (
          <div key={i} className="flex items-center gap-1.5">
            {i > 0 && <ArrowConnector />}
            <Tile bg={tintFor(app?.name).bg} size={TILE} title={prettyName(app?.name)}>
              <AppImage app={app} size={TILE / 2} />
            </Tile>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {steps.map((app, i) => (
          <span key={i} className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11.5px] text-neutral-600">
            {i === 0 ? "When " : ""}
            {prettyName(app?.name) || "Unknown"}
          </span>
        ))}
      </div>

      {isWebhookZap(zap) && <WebhookRow url={hookUrl(zap)} />}
    </article>
  )
}
