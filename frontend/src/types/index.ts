export type DistributionPoint = { x: number; y: number }

export type Distribution = {
  id: number
  question: number
  data: DistributionPoint[]
  created_at: string
}

export type Question = {
  id: number
  title: string
  description?: string
  created_at: string
  latest_distribution?: Distribution | null
}
