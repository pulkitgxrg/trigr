"use client"

import { useCallback, useRef, useState, type DragEvent } from "react"
import { Plus } from "lucide-react"
import { COLORS, ROUTES } from "@/lib/constants"
import { CANVAS_H, CANVAS_W, MAX_ZOOM, MIN_ZOOM, NODE_SIZE } from "@/lib/editor"
import { clamp, prettyName } from "@/lib/format"
import { DOT_GRID } from "@/lib/svg"
import { saveWorkflow, validateWorkflow } from "@/lib/workflows"
import type { AvailableApp, Point, StepType } from "@/lib/types"
import { useAvailableApps } from "@/hooks/useAvailableApps"
import { useWorkflowSteps } from "@/hooks/useWorkflowSteps"
import { useNodeDrag } from "@/hooks/useNodeDrag"
import { useEditorShortcuts } from "@/hooks/useEditorShortcuts"
import EditorRail from "@/components/editor/EditorRail"
import QuickAddStrip from "@/components/editor/QuickAddStrip"
import CanvasEdges from "@/components/editor/CanvasEdges"
import WorkflowNode from "@/components/editor/WorkflowNode"
import CanvasEmptyState from "@/components/editor/CanvasEmptyState"
import EditorToolbar from "@/components/editor/EditorToolbar"
import PublishPill from "@/components/editor/PublishButton"
import WorkflowNameInput from "@/components/editor/WorkflowNameInput"
import SidePanel from "@/components/editor/SidePanel"
import LibraryPanel, { type OpenGroups } from "@/components/editor/LibraryPanel"
import StepInspector from "@/components/editor/StepInspector"

export default function CreateWorkflowPage() {
  const { triggers, actions, loading } = useAvailableApps()
  const wf = useWorkflowSteps()
  const { setSelectedId, removeStep } = wf

  const [name, setName] = useState("Untitled workflow")
  const [query, setQuery] = useState("")
  const [openGroups, setOpenGroups] = useState<OpenGroups>({ trigger: true, action: true })
  const [zoom, setZoom] = useState(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  const dragPayload = useRef<{ app: AvailableApp; type: StepType } | null>(null)

  const deselect = useCallback(() => setSelectedId(null), [setSelectedId])
  useEditorShortcuts({ selectedId: wf.selectedId, onDelete: removeStep, onDeselect: deselect })

  const drag = useNodeDrag({ zoom, onMove: wf.moveStep, onSelect: setSelectedId })

  const add = (app: AvailableApp, type: StepType, position?: Point) => {
    wf.addStep(app, type, position)
    setError(null)
  }

  const addFromLibrary = (app: AvailableApp, type: StepType) => {
    add(app, type)
    setPanelOpen(false)
  }

  const startDrag = (app: AvailableApp, type: StepType) => {
    dragPayload.current = { app, type }
  }

  const onCanvasDrop = (e: DragEvent) => {
    e.preventDefault()
    const payload = dragPayload.current
    dragPayload.current = null
    const el = scrollRef.current
    if (!payload || !el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left + el.scrollLeft) / zoom
    const y = (e.clientY - r.top + el.scrollTop) / zoom
    add(payload.app, payload.type, {
      x: clamp(x - NODE_SIZE / 2, 0, CANVAS_W - NODE_SIZE),
      y: clamp(y - NODE_SIZE / 2, 0, CANVAS_H - NODE_SIZE),
    })
  }

  const openLibraryForNext = () => {
    deselect()
    setOpenGroups((g) => ({ ...g, action: true }))
    setPanelOpen(true)
  }

  const zoomBy = (delta: number) => setZoom((z) => Math.round(clamp(z + delta, MIN_ZOOM, MAX_ZOOM) * 10) / 10)

  const publish = async () => {
    setError(null)
    const invalid = validateWorkflow(wf.trigger, wf.actionSteps)
    if (invalid || !wf.trigger) return setError(invalid)
    setSaving(true)
    const failure = await saveWorkflow(name, wf.trigger, wf.actionSteps)
    if (failure) {
      setError(failure)
      setSaving(false)
      return
    }
    window.location.href = ROUTES.dashboard
  }

  const q = query.trim().toLowerCase()
  const filterApps = (list: AvailableApp[]) => (q ? list.filter((a) => prettyName(a.name).toLowerCase().includes(q)) : list)

  const selected = wf.selected
  const stepLabel = selected
    ? selected.type === "trigger"
      ? "Trigger"
      : `Step ${wf.actionSteps.findIndex((s) => s.id === selected.id) + 2}`
    : ""

  return (
    <div className="flex h-dvh w-full overflow-hidden font-sans text-neutral-900" style={{ background: COLORS.page }}>
      <EditorRail />
      <QuickAddStrip
        triggers={triggers}
        actions={actions}
        onBrowse={() => {
          deselect()
          setQuery("")
        }}
        onAdd={add}
        onDragStart={startDrag}
      />

      <main className="relative min-w-0 flex-1">
        <div
          ref={scrollRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={onCanvasDrop}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.canvas) deselect()
          }}
          className="absolute inset-0 overflow-auto"
        >
          <div style={{ width: CANVAS_W * zoom, height: CANVAS_H * zoom }}>
            <div
              data-canvas="1"
              className="relative origin-top-left"
              style={{ width: CANVAS_W, height: CANVAS_H, transform: `scale(${zoom})`, ...DOT_GRID }}
            >
              <CanvasEdges chain={wf.chain} />
              {wf.chain.map((step, i) => (
                <WorkflowNode
                  key={step.id}
                  step={step}
                  selected={step.id === wf.selectedId}
                  isLast={i === wf.chain.length - 1}
                  onPointerDown={drag.onPointerDown}
                  onPointerMove={drag.onPointerMove}
                  onPointerUp={drag.onPointerUp}
                  onSelect={setSelectedId}
                  onRemove={removeStep}
                  onAppend={openLibraryForNext}
                />
              ))}
            </div>
          </div>
        </div>

        <WorkflowNameInput value={name} onChange={setName} />

        {wf.chain.length === 0 && !loading && (
          <CanvasEmptyState firstTrigger={triggers[0]} onAdd={(app) => add(app, "trigger")} />
        )}

        <EditorToolbar
          zoom={zoom}
          canArrange={wf.chain.length >= 2}
          canClear={wf.steps.length > 0}
          onArrange={wf.arrange}
          onZoom={zoomBy}
          onResetZoom={() => setZoom(1)}
          onFit={() => scrollRef.current?.scrollTo({ left: 0, top: 0, behavior: "smooth" })}
          onClear={wf.clear}
        />

        <PublishPill saving={saving} error={error} onPublish={publish} />

        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="absolute right-4 top-4 flex h-10 items-center gap-1.5 rounded-full bg-neutral-950 px-4 text-[13px] font-medium text-white md:hidden"
        >
          <Plus className="h-3.5 w-3.5" /> Step
        </button>
      </main>

      <SidePanel
        open={panelOpen}
        query={query}
        saving={saving}
        onQueryChange={(value) => {
          setQuery(value)
          deselect()
        }}
        onClose={() => setPanelOpen(false)}
        onPublish={publish}
      >
        {selected ? (
          <StepInspector
            step={selected}
            stepLabel={stepLabel}
            onBack={deselect}
            onChange={(key, value) => wf.updateMeta(selected.id, key, value)}
            onRemove={() => removeStep(selected.id)}
          />
        ) : (
          <LibraryPanel
            triggers={filterApps(triggers)}
            actions={filterApps(actions)}
            loading={loading}
            filtering={!!q}
            openGroups={openGroups}
            onToggleGroup={(type) => setOpenGroups((g) => ({ ...g, [type]: !g[type] }))}
            onAdd={addFromLibrary}
            onDragStart={startDrag}
            triggerCount={wf.trigger ? 1 : 0}
            actionCount={wf.actionSteps.length}
          />
        )}
      </SidePanel>
    </div>
  )
}
