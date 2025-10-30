import { ReactNode } from 'react'

type Props = {
  title: string
  description?: string
  children: ReactNode
}

export default function Section({ title, description, children }: Props) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
      </div>
      {children}
    </section>
  )
}
