import { useState } from 'react'

type Props = {
  onSubmit: (values: { title: string; description?: string }) => Promise<void> | void
}

export default function QuestionForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedTitle = title.trim()
    const trimmedDesc = description.trim()
    if (!trimmedTitle) {
      setError('Title is required.')
      return
    }
    if (trimmedTitle.length > 255) {
      setError('Title must be at most 255 characters.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({ title: trimmedTitle, description: trimmedDesc || undefined })
      setTitle('')
      setDescription('')
    } catch (err: unknown) {
      setError('Failed to create question. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">Title</label>
        <input
          id="title"
          className="w-full border rounded px-3 py-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. What will be the temperature next Friday?"
          required
          maxLength={255}
        />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">Description (optional)</label>
        <textarea
          id="description"
          className="w-full border rounded px-3 py-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Provide context or assumptions"
          rows={3}
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {submitting ? 'Creating...' : 'Create Question'}
      </button>
    </form>
  )
}
