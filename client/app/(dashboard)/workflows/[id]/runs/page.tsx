"use client"

import { useParams } from "next/navigation"
import { Home, LogOut, Plus } from "lucide-react"
import { COLORS, ROUTES } from "@/lib/constants"
import { logout } from "@/lib/auth"
import { zapTitle } from "@/lib/zaps"
import { useRuns } from "@/hooks/useRuns"
import { isActive } from "@/lib/runs"
import { useNow } from "@/hooks/useNow"
import AppRail, { RailButton, RailLink } from "@/components/common/AppRail"
import { ErrorState } from "@/components/dashboard/ListStates"
import { RunListSkeleton } from "@/components/skeletons"
import EmptyRuns from "@/components/runs/EmptyRuns"
import RunList from "@/components/runs/RunList"
import RunsHeader from "@/components/runs/RunsHeader"

const ICON = "h-[18px] w-[18px]"
const CLOCK_MS = 30_000

export default function WorkflowRunsPage() {
  const { id } = useParams<{ id: string }>()
  const { zap, runs, loading, refreshing, error, reload, removeRun, clearHistory } = useRuns(id)
  const now = useNow(CLOCK_MS)
  const title = zap ? zapTitle(zap) : loading ? "Loading…" : "Workflow"

  return (
    <div className="flex min-h-dvh font-sans text-neutral-900" style={{ background: COLORS.page }}>
      <AppRail
        logoHref={ROUTES.home}
        sticky
        footer={
          <RailButton onClick={logout} label="Log out">
            <LogOut className={ICON} />
          </RailButton>
        }
      >
        <RailLink href={ROUTES.dashboard} label="Dashboard">
          <Home className={ICON} />
        </RailLink>
        <RailLink href={ROUTES.createWorkflow} label="New workflow">
          <Plus className={ICON} />
        </RailLink>
      </AppRail>

      <main className="min-w-0 flex-1 px-4 pb-16 pt-8 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl">
          <RunsHeader
            workflowId={id}
            title={title}
            refreshing={refreshing}
            canClear={!loading && !error && runs.some((r) => !isActive(r.status))}
            onRefresh={reload}
            onClear={clearHistory}
          />
          <section className="mt-6">
            {loading ? (
              <RunListSkeleton />
            ) : error ? (
              <ErrorState message={error} onRetry={reload} />
            ) : !zap || runs.length === 0 ? (
              <EmptyRuns />
            ) : (
              <RunList runs={runs} zap={zap} now={now} onDelete={removeRun} />
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
