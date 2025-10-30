import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { createDistribution, getQuestion } from '@/api/questions'
import type { DistributionPoint, Question } from '@/types'
import ProbabilityChart from '@/components/ProbabilityChart'

export default function QuestionDetailPage() {
  const params = useParams()
  const id = useMemo(() => Number(params.id), [params.id])
  const [question, setQuestion] = useState<Question | null>(null)
  const [points, setPoints] = useState<DistributionPoint[]>([])
  const [saving, setSaving] = useState(false)

  async function load() {
    const q = await getQuestion(id)
    setQuestion(q)
    if (q.latest_distribution?.data) {
      setPoints(q.latest_distribution.data)
    }
  }

  useEffect(() => {
    if (!Number.isFinite(id)) return
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleSave = useCallback(async () => {
    if (!Number.isFinite(id)) return
    setSaving(true)
    try {
      await createDistribution(id, points)
      await load()
    } finally {
      setSaving(false)
    }
  }, [id, points])

  if (!question) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{question.title}</h1>
        {question.description && (
          <p className="text-gray-700 mt-1">{question.description}</p>
        )}
      </div>

      <div className="bg-white border rounded p-4">
        <ProbabilityChart initial={question.latest_distribution?.data ?? []} onChange={setPoints} />
        <div className="mt-4 flex gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Distribution'}
          </button>
        </div>
      </div>

      {question.latest_distribution && (
        <div className="text-sm text-gray-600">
          Last saved: {new Date(question.latest_distribution.created_at).toLocaleString()}
        </div>
      )}
    </div>
  )
}
