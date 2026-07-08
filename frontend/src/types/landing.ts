export type BillingCycle = "monthly" | "annual"

export interface TrustLogo {
  label: string
}

export interface HeroMatch {
  plate: string
  driver: string
  eta: string
  score: number
  top: boolean
}

export type ProblemIcon = "clock" | "shield-alert" | "eye-off"

export interface ProblemItem {
  icon: ProblemIcon
  title: string
  body: string
}

export type StepIcon = "inbox" | "sparkles" | "check" | "map-pin"

export interface StepItem {
  icon: StepIcon
  title: string
  body: string
}

export type FeatureIcon = "wand" | "target" | "calendar-range" | "shield-check" | "map-pin" | "rupee"

export interface FeatureItem {
  icon: FeatureIcon
  title: string
  body: string
}

export interface PricingTier {
  id: string
  name: string
  description: string
  monthlyPrice: number | null
  annualPrice: number | null
  cta: string
  popular: boolean
}

export type ComparisonCell = string | boolean

export interface ComparisonRow {
  feature: string
  starter: ComparisonCell
  growth: ComparisonCell
  enterprise: ComparisonCell
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  defaultOpen?: boolean
}

export interface FooterLink {
  label: string
  href?: string
}

export interface FooterColumn {
  heading: string
  links: FooterLink[]
}
