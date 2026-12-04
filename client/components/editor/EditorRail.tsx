import { Home, Workflow, X } from "lucide-react"
import { ROUTES } from "@/lib/constants"
import AppRail, { RailCurrent, RailLink } from "@/components/common/AppRail"

const ICON = "h-[18px] w-[18px]"

export default function EditorRail() {
  return (
    <AppRail
      logoHref={ROUTES.dashboard}
      footer={
        <RailLink href={ROUTES.dashboard} label="Close editor">
          <X className={ICON} />
        </RailLink>
      }
    >
      <RailLink href={ROUTES.dashboard} label="Dashboard">
        <Home className={ICON} />
      </RailLink>
      <RailCurrent>
        <Workflow className={ICON} />
      </RailCurrent>
    </AppRail>
  )
}
