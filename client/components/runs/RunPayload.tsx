import { payloadText } from "@/lib/runs"

export default function RunPayload({ value }: { value: unknown }) {
  return (
    <>
      <p className="mb-2 mt-5 text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">Webhook payload</p>
      <pre className="max-h-72 overflow-auto rounded-2xl bg-neutral-950 p-4 font-mono text-[12px] leading-relaxed text-neutral-200">
        {payloadText(value)}
      </pre>
    </>
  )
}
