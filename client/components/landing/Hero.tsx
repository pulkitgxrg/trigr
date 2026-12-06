import Link from "next/link"
import { ArrowRight, Plus } from "lucide-react"
import { IconBrandGithub } from "@tabler/icons-react"
import { GITHUB_URL, ROUTES } from "@/lib/constants"
import { STACK } from "@/lib/content"
import TwoToneHeading from "@/components/common/TwoToneHeading"
import { textLinkClass } from "@/components/auth/styles"
import HeroEmailForm from "./HeroEmailForm"
import HeroVisual from "./HeroVisual"

function SignedInActions() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link
        href={ROUTES.dashboard}
        className="flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-[15px] font-medium text-white transition-transform active:scale-[0.98]"
      >
        Go to dashboard <ArrowRight className="h-4 w-4" />
      </Link>
      <Link
        href={ROUTES.createWorkflow}
        className="flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-medium text-neutral-900 ring-1 ring-black/[0.08] transition-colors hover:bg-neutral-50"
      >
        <Plus className="h-4 w-4" /> New workflow
      </Link>
    </div>
  )
}

function StackStrip() {
  return (
    <div className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-x-10 gap-y-4 text-neutral-400">
      <span className="text-[13px]">Runs on</span>
      {STACK.map((t) => (
        <span key={t} className="text-[17px] font-semibold tracking-tight text-neutral-500">{t}</span>
      ))}
    </div>
  )
}

export default function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
      <div className="mx-auto max-w-4xl text-center">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-black/[0.07] bg-white py-1 pl-1 pr-3 text-[13px] font-medium text-neutral-800 transition-colors hover:bg-neutral-50"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-950 text-white">
            <IconBrandGithub className="h-3.5 w-3.5" />
          </span>
          Open source · MIT licensed
        </a>
        <TwoToneHeading
          as="h1"
          lead="Connect anything."
          muted="Automate everything."
          mutedClassName="text-neutral-400"
          className="mx-auto mt-7 max-w-[15ch] text-[44px] font-medium leading-[1.02] tracking-[-0.035em] sm:max-w-none sm:text-[64px] lg:text-[80px]"
        />
        <p className="mx-auto mt-6 max-w-[34rem] text-[16.5px] leading-relaxed text-neutral-500 sm:text-[18px]">
          Turn a webhook into an email, a Slack or Discord message, or an API call. Build the workflow on a canvas and it runs on its own.
        </p>
        <div className="mt-10">{signedIn ? <SignedInActions /> : <HeroEmailForm />}</div>
        {!signedIn && (
          <p className="mt-6 text-[14.5px] text-neutral-500">
            Already have an account?{" "}
            <Link href={ROUTES.login} className={textLinkClass}>
              Log in
            </Link>
          </p>
        )}
      </div>
      <HeroVisual />
      <StackStrip />
    </section>
  )
}
