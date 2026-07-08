import { DifferentiatorSection } from "@/components/marketing/DifferentiatorSection"
import { FeaturesSection } from "@/components/marketing/FeaturesSection"
import { FinalCtaSection } from "@/components/marketing/FinalCtaSection"
import { HeroSection } from "@/components/marketing/HeroSection"
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection"
import { LandingFooter } from "@/components/marketing/LandingFooter"
import { LandingNavbar } from "@/components/marketing/LandingNavbar"
import { LandingToast } from "@/components/marketing/LandingToast"
import { PricingSection } from "@/components/marketing/PricingSection"
import { ProblemSection } from "@/components/marketing/ProblemSection"
import { useLanding } from "@/hooks/useLanding"

export function Landing() {
  const l = useLanding()

  return (
    <div className="min-w-0 overflow-x-hidden bg-white text-[#14171c]">
      <LandingNavbar navOpen={l.navOpen} onToggleNav={l.toggleNav} onNavLinkClick={l.handleNavLinkClick} />

      <div id="top" />

      <HeroSection onScrollTo={l.scrollToId} />
      <ProblemSection />
      <HowItWorksSection />
      <FeaturesSection />
      <DifferentiatorSection />
      <PricingSection
        billing={l.billing}
        onSetBilling={l.setBilling}
        onCta={l.showToast}
        openFaqIds={l.openFaqIds}
        onToggleFaq={l.toggleFaq}
      />
      <FinalCtaSection onScrollTo={l.scrollToId} />
      <LandingFooter onScrollTo={l.scrollToId} onPlaceholder={l.showToast} />

      <LandingToast message={l.toast} />
    </div>
  )
}
