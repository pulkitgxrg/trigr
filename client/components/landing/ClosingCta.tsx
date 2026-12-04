import Link from "next/link"
import { Plus } from "lucide-react"
import { IconBrandGithub } from "@tabler/icons-react"
import { COLORS, GITHUB_URL, ROUTES } from "@/lib/constants"
import TwoToneHeading from "@/components/common/TwoToneHeading"

export default function ClosingCta({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="px-4 py-28 text-center sm:px-6" style={{ background: COLORS.page }}>
      <TwoToneHeading
        lead="Your first workflow"
        muted="is a minute away."
        mutedClassName="text-neutral-400"
        className="mx-auto max-w-2xl text-[36px] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[52px]"
      />
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={signedIn ? ROUTES.createWorkflow : ROUTES.signup}
          className="flex items-center gap-2 rounded-full bg-neutral-950 py-1.5 pl-1.5 pr-5 text-[14px] font-medium text-white transition-transform active:scale-[0.98]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
            <Plus className="h-4 w-4" />
          </span>
          {signedIn ? "Build a new workflow" : "Create a free account"}
        </Link>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[14px] font-medium text-neutral-900 ring-1 ring-black/[0.06] transition-colors hover:bg-neutral-50"
        >
          <IconBrandGithub className="h-4 w-4" /> Self-host it
        </a>
      </div>
    </section>
  )
}
