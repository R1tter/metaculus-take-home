import { api } from './client'
import type { Question, Distribution, DistributionPoint } from '@/types'

export async function listQuestions(): Promise<Question[]> {
  const res = await api.get<Question[]>('/questions')
  return res.data
}

export async function createQuestion(input: { title: string; description?: string }): Promise<Question> {
  const res = await api.post<Question>('/questions', input)
  return res.data
}

export async function getQuestion(id: number): Promise<Question> {
  const res = await api.get<Question>(`/questions/${id}`)
  return res.data
}

export async function createDistribution(questionId: number, data: DistributionPoint[]): Promise<Distribution> {
  const res = await api.post<Distribution>('/distributions', { question: questionId, data })
  return res.data
}
