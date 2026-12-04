"use client"

import { useMemo, useState } from "react"
import { Toaster } from "react-hot-toast"
import { Home, LogOut, Plus } from "lucide-react"
import { COLORS, ROUTES } from "@/lib/constants"
import { logout } from "@/lib/auth"
import { matchesQuery, zapStats } from "@/lib/zaps"
import { useZaps } from "@/hooks/useZaps"
import AppRail, { RailButton, RailCurrent, RailLink } from "@/components/common/AppRail"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import StatsRow from "@/components/dashboard/StatsRow"
import WorkflowList from "@/components/dashboard/WorkflowList"

const TOAST_STYLE = { borderRadius: 999, fontSize: 13, background: "#0a0a0a", color: "#fff" }
const ICON = "h-[18px] w-[18px]"

export default function DashboardPage() {
  const { zaps, loading, error, reload, remove } = useZaps()
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => zaps.filter((z) => matchesQuery(z, query)), [zaps, query])
  const stats = useMemo(() => zapStats(zaps), [zaps])

  return (
    <div className="flex min-h-dvh font-sans text-neutral-900" style={{ background: COLORS.page }}>
      <Toaster position="bottom-center" toastOptions={{ style: TOAST_STYLE }} />

      <AppRail
        logoHref={ROUTES.home}
        sticky
        footer={
          <RailButton onClick={logout} label="Log out">
            <LogOut className={ICON} />
          </RailButton>
        }
      >
        <RailCurrent>
          <Home className={ICON} />
        </RailCurrent>
        <RailLink href={ROUTES.createWorkflow} label="New workflow">
          <Plus className={ICON} />
        </RailLink>
      </AppRail>

      <main className="min-w-0 flex-1 px-4 pb-16 pt-8 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <DashboardHeader query={query} onQueryChange={setQuery} onLogout={logout} />
          <StatsRow stats={stats} loading={loading} />
          <WorkflowList zaps={zaps} filtered={filtered} query={query} loading={loading} error={error} onReload={reload} onDelete={remove} />
        </div>
      </main>
    </div>
  )
}
