export type NavItem = {
  label: string
  href: string
}

export type Feature = {
  title: string
  description: string
  icon: string
}

export type Metric = {
  label: string
  value: string
  delta: string
  tone: "positive" | "neutral" | "negative"
}

export type PricingPlan = {
  name: string
  price: string
  description: string
  features: string[]
  highlighted?: boolean
}
