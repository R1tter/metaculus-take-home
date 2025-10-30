import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { createDistribution, getQuestion } from '@/api/questions'
import type { DistributionPoint, Question } from '@/types'
import ProbabilityChart from '@/components/ProbabilityChart'
import Section from '@/components/ui/Section'
import { Card, CardContent, CardFooter } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'

export default function QuestionDetailPage() {
  const params = useParams()
  const id = useMemo(() => Number(params.id), [params.id])
  const [question, setQuestion] = useState<Question | null>(null)
  const [points, setPoints] = useState<DistributionPoint[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const load = useCallback(async () => {
    const q = await getQuestion(id)
    setQuestion(q)
    if (q.latest_distribution?.data) {
      setPoints(q.latest_distribution.data)
    }
  }, [id])

  useEffect(() => {
    if (!Number.isFinite(id)) return
    load()
  }, [id, load])

  const handleSave = useCallback(async () => {
    if (!Number.isFinite(id)) return
    setError(null)
    setSuccess(null)

    const hasSignal = points.some((p) => p.y > 0)
    const outOfBounds = points.some((p) => p.y < 0 || p.y > 1)
    if (!hasSignal) {
      setError('Please draw a distribution (some probability must be > 0).')
      return
    }
    if (outOfBounds) {
      setError('All y values must be within [0, 1].')
      return
    }

    setSaving(true)
    try {
      await createDistribution(id, points)
      await load()
      setSuccess('Distribution saved successfully.')
    } catch (e) {
      setError('Failed to save distribution. Please try again.')
    } finally {
      setSaving(false)
    }
  }, [id, points, load])

  if (!question) return <div>Loading...</div>

  return (
    <div className="space-y-8">
      <Section title={question.title} description={question.description || undefined}>
        <Card>
          <CardContent>
            {error && <Alert variant="error" className="mb-3">{error}</Alert>}
            {success && <Alert variant="success" className="mb-3">{success}</Alert>}
            <ProbabilityChart initial={question.latest_distribution?.data ?? []} onChange={setPoints} />
          </CardContent>
          <CardFooter>
            <div className="flex items-center gap-3">
              <Button type="button" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Distribution'}
              </Button>
              {question.latest_distribution && (
                <div className="text-xs text-gray-500">
                  Last saved: {new Date(question.latest_distribution.created_at).toLocaleString()}
                </div>
              )}
            </div>
          </CardFooter>
        </Card>
      </Section>
    </div>
  )
}
