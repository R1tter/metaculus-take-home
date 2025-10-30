import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import QuestionForm from '../QuestionForm'

function setup(onSubmit = vi.fn()) {
  render(<QuestionForm onSubmit={onSubmit} />)
  const title = screen.getByLabelText(/title/i) as HTMLInputElement
  const description = screen.getByLabelText(/description/i) as HTMLTextAreaElement
  const submit = screen.getByRole('button', { name: /create question/i })
  return { title, description, submit, onSubmit }
}

it('shows error when title is empty', async () => {
  const { submit } = setup()
  fireEvent.click(submit)
  expect(await screen.findByText(/title is required/i)).toBeInTheDocument()
})

it('limits title length to 255 characters', async () => {
  const { title, submit } = setup()
  fireEvent.change(title, { target: { value: 'a'.repeat(256) } })
  fireEvent.click(submit)
  expect(await screen.findByText(/at most 255/i)).toBeInTheDocument()
})

it('submits with trimmed values', async () => {
  const onSubmit = vi.fn().mockResolvedValue(undefined)
  const { title, description, submit } = setup(onSubmit)
  fireEvent.change(title, { target: { value: '  Hello  ' } })
  fireEvent.change(description, { target: { value: '  World  ' } })
  fireEvent.click(submit)
  await waitFor(() => expect(onSubmit).toHaveBeenCalled())
  expect(onSubmit).toHaveBeenCalledWith({ title: 'Hello', description: 'World' })
})
