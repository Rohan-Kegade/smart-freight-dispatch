export type OrgSize = "1-10" | "11-50" | "51-200" | "200+"

export type SubscriptionStatus = "trial" | "active" | "past_due" | "cancelled"

export interface Organization {
  id: string
  companyName: string
  industry: string
  size: OrgSize | ""
  country: string
  createdAt: string
  subscriptionStatus: SubscriptionStatus
  plan: string
}
