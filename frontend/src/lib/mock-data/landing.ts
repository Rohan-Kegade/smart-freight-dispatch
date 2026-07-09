import type {
  FaqItem,
  FeatureItem,
  FooterColumn,
  HeroMatch,
  PricingTier,
  ProblemItem,
  StepItem,
  TrustLogo,
} from "@/types/landing"

export const trustLogos: TrustLogo[] = [
  { label: "TransCorp" },
  { label: "RoadLink" },
  { label: "CargoWings" },
  { label: "HaulPro" },
]

export const heroMatches: HeroMatch[] = [
  { plate: "FL-4471-QR", driver: "J. Romero", eta: "ETA 20:30", score: 96, top: true },
  { plate: "FL-5092-EG", driver: "D. Keller", eta: "ETA 22:15", score: 89, top: false },
  { plate: "FL-8899-YZ", driver: "A. Novak", eta: "ETA 21:00", score: 81, top: false },
]

export const problems: ProblemItem[] = [
  {
    icon: "clock",
    title: "Slow manual matching",
    body: "Dispatchers scan spreadsheets and call around to find a free truck — minutes per request that add up across a busy day.",
  },
  {
    icon: "shield-alert",
    title: "Inconsistent decisions",
    body: "Match quality depends on who is on shift. Tribal knowledge walks out the door when an experienced dispatcher leaves.",
  },
  {
    icon: "eye-off",
    title: "No real-time visibility",
    body: "Once a truck rolls out, you are blind until it returns. Delays and idle vehicles surface too late to act on.",
  },
]

export const steps: StepItem[] = [
  {
    icon: "inbox",
    title: "Request comes in",
    body: "Log it by phone, or paste/dictate what the client said — AI parses it into structured fields.",
  },
  {
    icon: "sparkles",
    title: "Engine finds the match",
    body: "A rule-based engine ranks vehicle + driver + slot by capacity, proximity, compliance and cost.",
  },
  {
    icon: "check",
    title: "Confirm & assign",
    body: "Review the explained recommendation and confirm in a click. Driver and client are notified instantly.",
  },
  {
    icon: "map-pin",
    title: "Track the trip live",
    body: "Follow milestones in real time and catch delays or exceptions before they become problems.",
  },
]

export const features: FeatureItem[] = [
  {
    icon: "wand",
    title: "AI-assisted request intake",
    body: "Type, paste, or dictate a request — AI extracts client, cargo, route and timing into a clean form.",
  },
  {
    icon: "target",
    title: "Deterministic matching engine",
    body: "Fast, explainable, rule-based ranking — never a black box. Every score is traceable to a reason.",
  },
  {
    icon: "calendar-range",
    title: "Real-time fleet visibility",
    body: "A Gantt-style schedule shows every vehicle and driver's allocation across time at a glance.",
  },
  {
    icon: "shield-check",
    title: "Compliance guardrails",
    body: "License/permit expiry and duty-hour limits are enforced automatically, before a match is offered.",
  },
  {
    icon: "map-pin",
    title: "Live tracking & exceptions",
    body: "Follow trip milestones live and get alerted on delays, breakdowns or unresponsive drivers.",
  },
  {
    icon: "dollar",
    title: "Transparent pricing per match",
    body: "See estimated cost, client rate and margin on every recommendation — protect profit on each trip.",
  },
]

export const diffPoints: string[] = [
  "Same inputs always produce the same match — auditable and repeatable.",
  "AI never silently overrides a rule; it explains, it doesn't decide.",
  "Every recommendation cites the exact reasons behind its score.",
]

export const contrastBad: string[] = [
  "“Trust the algorithm” with no explanation",
  "Results shift unpredictably run to run",
  "Hard to audit when something goes wrong",
]

export const contrastGood: string[] = [
  "Plain-language reason on every match",
  "Deterministic — repeatable every time",
  "Fully auditable decision trail",
]

export const pricingTiers: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For small fleets getting off spreadsheets.",
    monthlyPrice: 99,
    annualPrice: 79,
    vehicleLimit: "15 vehicles",
    userLimit: "3 dispatchers",
    cta: "Get Started",
    popular: false,
  },
  {
    id: "growth",
    name: "Growth",
    description: "For growing operations that dispatch daily.",
    monthlyPrice: 249,
    annualPrice: 199,
    vehicleLimit: "60 vehicles",
    userLimit: "15 dispatchers",
    cta: "Get Started",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large multi-depot fleets with custom needs.",
    monthlyPrice: null,
    annualPrice: null,
    vehicleLimit: "Unlimited vehicles",
    userLimit: "Unlimited dispatchers",
    cta: "Contact Sales",
    popular: false,
  },
]

export const faqs: FaqItem[] = [
  {
    id: "change-plans",
    question: "Can I change plans later?",
    answer:
      "Yes — upgrade or downgrade anytime from your account settings. Changes are prorated on your next invoice, no re-onboarding required.",
    defaultOpen: true,
  },
  {
    id: "free-trial",
    question: "Is there a free trial?",
    answer:
      "Every paid plan starts with a 14-day free trial. No credit card required to begin, and your data carries over if you subscribe.",
  },
  {
    id: "exceed-limit",
    question: "What happens if I exceed my vehicle limit?",
    answer:
      "We'll notify you as you approach the limit. You can add vehicles à la carte or move to the next tier — dispatch is never blocked mid-operation.",
  },
  {
    id: "enterprise-contracts",
    question: "Do you offer custom enterprise contracts?",
    answer:
      "Yes. Enterprise includes custom vehicle/user limits, SLA guarantees, dedicated support, and optional on-prem or private-cloud deployment. Contact sales to scope it.",
  },
]

export const footerColumns: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How It Works", href: "#how" },
      { label: "Pricing", href: "#pricing" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Live Tracking", href: "/tracking" },
      { label: "Driver Portal", href: "/driver-portal" },
    ],
  },
  {
    heading: "Company",
    links: [{ label: "About" }, { label: "Careers" }, { label: "Blog" }, { label: "Contact" }],
  },
  {
    heading: "Legal",
    links: [{ label: "Privacy Policy" }, { label: "Terms of Service" }, { label: "Security" }, { label: "DPA" }],
  },
]
