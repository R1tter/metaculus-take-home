import { describe, it, expect, vi, beforeEach } from 'vitest'
import { listQuestions, createQuestion, getQuestion, createDistribution } from '../questions'
import { api } from '../client'

vi.mock('../client', () => {
  const axiosMock = {
    get: vi.fn(),
    post: vi.fn(),
  }
  return { api: axiosMock }
})

describe('questions api', () => {
  beforeEach(() => {
    (api.get as any).mockReset()
    (api.post as any).mockReset()
  })

  it('lists questions', async () => {
    ;(api.get as any).mockResolvedValue({ data: [{ id: 1, title: 'Q1', created_at: 'now' }] })
    const res = await listQuestions()
    expect(api.get).toHaveBeenCalledWith('/questions')
    expect(res[0].title).toBe('Q1')
  })

  it('creates question', async () => {
    ;(api.post as any).mockResolvedValue({ data: { id: 2, title: 'New', created_at: 'now' } })
    const res = await createQuestion({ title: 'New' })
    expect(api.post).toHaveBeenCalledWith('/questions', { title: 'New' })
    expect(res.id).toBe(2)
  })

  it('gets question', async () => {
    ;(api.get as any).mockResolvedValue({ data: { id: 3, title: 'Q3', created_at: 'now' } })
    const res = await getQuestion(3)
    expect(api.get).toHaveBeenCalledWith('/questions/3')
    expect(res.id).toBe(3)
  })

  it('creates distribution', async () => {
    ;(api.post as any).mockResolvedValue({ data: { id: 10, question: 1, data: [], created_at: 'now' } })
    const res = await createDistribution(1, [{ x: 0, y: 0 }])
    expect(api.post).toHaveBeenCalledWith('/distributions', { question: 1, data: [{ x: 0, y: 0 }] })
    expect(res.id).toBe(10)
  })
})
