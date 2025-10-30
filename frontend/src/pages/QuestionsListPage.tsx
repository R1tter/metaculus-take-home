import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createQuestion, listQuestions } from '@/api/questions'
import type { Question } from '@/types'
import QuestionForm from '@/components/QuestionForm'

export default function QuestionsListPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const data = await listQuestions()
      setQuestions(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(values: { title: string; description?: string }) {
    await createQuestion(values)
    await load()
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-lg font-semibold mb-3">Create a new question</h2>
        <QuestionForm onSubmit={handleCreate} />
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">All questions</h2>
        {loading && <div>Loading...</div>}
        {!loading && questions.length === 0 && (
          <div className="text-gray-500">No questions yet. Create the first one!</div>
        )}
        <ul className="divide-y bg-white border rounded">
          {questions.map((q) => (
            <li key={q.id} className="p-4 hover:bg-gray-50">
              <Link to={`/questions/${q.id}`} className="font-medium text-blue-700">
                {q.title}
              </Link>
              {q.description && (
                <div className="text-sm text-gray-600 mt-1">{q.description}</div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
