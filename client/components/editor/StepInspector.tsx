import { ArrowLeft, Trash2 } from "lucide-react"
import { ACTION_FIELDS, describe } from "@/lib/editor"
import { prettyName, tintFor } from "@/lib/format"
import type { StepField, WorkflowStep } from "@/lib/types"
import AppImage from "@/components/common/AppImage"

const INPUT =
  "w-full rounded-xl border border-black/5 bg-white px-3 py-2.5 text-[13px] text-neutral-900 placeholder:text-neutral-400 outline-none transition-shadow focus:ring-2 focus:ring-neutral-900/10"

function FieldInput({ step, field, onChange }: { step: WorkflowStep; field: StepField; onChange: (key: string, value: string) => void }) {
  const id = `${step.id}-${field.key}`
  const raw = step.metadata[field.key] ?? ""
  const saved = !!field.secret && raw.startsWith("enc:")
  const value = saved ? "" : raw
  const placeholder = saved ? "Saved. Type to replace" : field.placeholder
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[12px] font-medium text-neutral-700">
        {field.label}
      </label>
      {field.type === "select" ? (
        <select
          id={id}
          value={raw || field.options?.[0] || ""}
          onChange={(e) => onChange(field.key, e.target.value)}
          className={INPUT}
        >
          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea
          id={id}
          rows={4}
          placeholder={placeholder}
          value={value}
          spellCheck={field.monospace ? false : undefined}
          onChange={(e) => onChange(field.key, e.target.value)}
          className={`${INPUT} resize-none${field.monospace ? " font-mono text-[12px]" : ""}`}
        />
      ) : (
        <input
          id={id}
          type={field.type}
          placeholder={placeholder}
          value={value}
          autoComplete={field.type === "password" ? "new-password" : "off"}
          onChange={(e) => onChange(field.key, e.target.value)}
          className={INPUT}
        />
      )}
      {field.hint && <p className="mt-1.5 text-[11.5px] leading-snug text-neutral-500">{field.hint}</p>}
    </div>
  )
}

export default function StepInspector({
  step,
  stepLabel,
  onBack,
  onChange,
  onRemove,
}: {
  step: WorkflowStep
  stepLabel: string
  onBack: () => void
  onChange: (key: string, value: string) => void
  onRemove: () => void
}) {
  const fields = ACTION_FIELDS[step.app.name]
  const stepNumber = stepLabel.match(/^Step (\d+)$/)?.[1]
  const outputRef = stepNumber ? `{step${stepNumber}.output}` : null

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-2 pb-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to library"
          className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-white/70"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <span className="text-[13px] font-medium text-neutral-800">{stepLabel}</span>
      </div>

      <div className="mx-2 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: tintFor(step.app.name).bg }}>
          <AppImage app={step.app} size={24} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium text-neutral-900">{prettyName(step.app.name)}</p>
          <p className="truncate text-[12px] text-neutral-500">{describe(step.app, step.type)}</p>
        </div>
      </div>

      <div className="mt-5 flex-1 space-y-4 overflow-y-auto px-2">
        {fields ? (
          <>
            {fields.map((f) => (
              <FieldInput key={f.key} step={step} field={f} onChange={onChange} />
            ))}
            {step.app.name === "AiStep" && outputRef && (
              <p className="rounded-xl bg-white/70 px-3 py-2.5 text-[12px] leading-snug text-neutral-600">
                Later steps can use this answer as{" "}
                <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[11.5px] text-neutral-900">{outputRef}</code>
              </p>
            )}
          </>
        ) : (
          <p className="text-[12.5px] leading-relaxed text-neutral-500">
            {step.type === "trigger"
              ? "This trigger needs no setup. It fires whenever its event arrives."
              : "This step needs no setup."}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="mx-2 mt-4 flex items-center justify-center gap-2 rounded-full border border-black/5 bg-white/60 py-2.5 text-[13px] font-medium text-red-600 transition-colors hover:bg-white"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Remove step
      </button>
    </div>
  )
}
