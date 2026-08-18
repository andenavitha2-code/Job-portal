import type { JobType } from '@/types'

const STYLES: Record<JobType, string> = {
  'Full-time': 'bg-teal-50 text-teal-600 border-teal-100',
  'Part-time': 'bg-amber-50 text-amber-650 border-amber-100',
  Contract: 'bg-ink-100 text-ink-600 border-ink-200',
  Internship: 'bg-rose-50 text-rose-600 border-rose-100',
  Remote: 'bg-ink-900 text-white border-ink-900',
}

export function JobTypeBadge({ type }: { type: JobType }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[type]}`}
    >
      {type}
    </span>
  )
}
