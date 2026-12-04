import { cookies } from "next/headers"
import { COLORS, TOKEN_COOKIE } from "@/lib/constants"
import SiteNav from "@/components/site/SiteNav"
import SiteFooter from "@/components/site/SiteFooter"
import Hero from "@/components/landing/Hero"
import AboutSection from "@/components/landing/AboutSection"
import HowItWorks from "@/components/landing/HowItWorks"
import BuilderSection from "@/components/landing/BuilderSection"
import IntegrationsSection from "@/components/landing/IntegrationsSection"
import ClosingCta from "@/components/landing/ClosingCta"

export default async function Home() {
  const signedIn = (await cookies()).has(TOKEN_COOKIE)

  return (
    <div className="min-h-dvh bg-white font-sans text-neutral-950">
      <SiteNav signedIn={signedIn} />
      <main>
        <Hero signedIn={signedIn} />
        <div className="text-white" style={{ background: COLORS.ink }}>
          <AboutSection />
          <HowItWorks />
          <BuilderSection />
          <IntegrationsSection />
        </div>
        <ClosingCta signedIn={signedIn} />
      </main>
      <SiteFooter />
    </div>
  )
}
