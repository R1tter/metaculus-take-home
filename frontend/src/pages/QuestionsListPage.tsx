import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createQuestion, listQuestions } from '@/api/questions'
import type { Question } from '@/types'
import QuestionForm from '@/components/QuestionForm'
import Section from '@/components/ui/Section'
import { Card, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

export default function QuestionsListPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await listQuestions()
      setQuestions(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleCreate = useCallback(async (values: { title: string; description?: string }) => {
    await createQuestion(values)
    await load()
  }, [load])

  return (
    <div className="space-y-8">
      <Section title="Create a new question" description="Start by defining the forecast you want to make.">
        <Card>
          <CardContent>
            <QuestionForm onSubmit={handleCreate} />
          </CardContent>
        </Card>
      </Section>

      <Section title="All questions" description="Browse existing forecasts and add your distribution.">
        <Card>
          <CardContent>
            {loading && (
              <div className="flex items-center gap-2 text-gray-600"><Spinner /> <span>Loading...</span></div>
            )}
            {!loading && questions.length === 0 && (
              <div className="text-gray-600">No questions yet. Be the first to create one above.</div>
            )}
            {!loading && questions.length > 0 && (
              <ul className="divide-y">
                {questions.map((q) => (
                  <li key={q.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link to={`/questions/${q.id}`} className="font-medium text-brand-700 hover:underline">
                          {q.title}
                        </Link>
                        {q.description && (
                          <div className="text-sm text-gray-600 mt-1">{q.description}</div>
                        )}
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/questions/${q.id}`)}>
                        Open
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </Section>
    </div>
  )
}
