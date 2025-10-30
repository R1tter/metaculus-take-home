import clsx from 'clsx'
import { HTMLAttributes } from 'react'

type Variant = 'success' | 'error' | 'info'

type Props = HTMLAttributes<HTMLDivElement> & { variant?: Variant }

export default function Alert({ variant = 'info', className, ...rest }: Props) {
  const variants: Record<Variant, string> = {
    success: 'bg-green-50 text-green-800 border-green-200',
    error: 'bg-red-50 text-red-800 border-red-200',
    info: 'bg-brand-50 text-brand-900 border-brand-200',
  }
  return (
    <div className={clsx('border rounded px-3 py-2 text-sm', variants[variant], className)} {...rest} />
  )
}
