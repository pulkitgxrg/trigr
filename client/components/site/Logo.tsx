import Link from "next/link"
import { Workflow } from "lucide-react"
import { APP_NAME, ROUTES } from "@/lib/constants"

export default function Logo({ tone = "dark", href = ROUTES.home }: { tone?: "dark" | "light"; href?: string }) {
  return (
    <Link
      href={href}
      aria-label={`${APP_NAME} home`}
      className={`flex items-center gap-2 ${tone === "dark" ? "text-neutral-950" : "text-white"}`}
    >
      <Workflow className="h-[22px] w-[22px]" strokeWidth={2.25} />
      <span className="text-[17px] font-semibold tracking-tight">{APP_NAME}</span>
    </Link>
  )
}
