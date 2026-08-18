import { Link } from 'react-router-dom'
import { MapPin, Bookmark, BookmarkCheck, Wallet } from 'lucide-react'
import type { Job } from '@/types'
import { JobTypeBadge } from '@/components/JobTypeBadge'
import { formatSalary, timeAgo } from '@/utils/format'

interface JobCardProps {
  job: Job
  isSaved?: boolean
  onToggleSave?: (job: Job) => void
  hasApplied?: boolean
}

export function JobCard({ job, isSaved, onToggleSave, hasApplied }: JobCardProps) {
  return (
    <div className="group relative rounded-lg border border-ink-200 bg-white p-5 hover:border-ink-300 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/jobs/${job.id}`} className="block">
            <h3 className="font-display font-semibold text-ink-900 truncate group-hover:text-amber-650">
              {job.title}
            </h3>
          </Link>
          <p className="text-sm text-ink-500 mt-0.5">{job.company}</p>
        </div>
        {onToggleSave && (
          <button
            onClick={() => onToggleSave(job)}
            aria-label={isSaved ? 'Unsave job' : 'Save job'}
            className="shrink-0 rounded-md p-1.5 text-ink-400 hover:bg-amber-50 hover:text-amber-650"
          >
            {isSaved ? (
              <BookmarkCheck className="h-5 w-5 text-amber-500" />
            ) : (
              <Bookmark className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-500">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-1">
          <Wallet className="h-3.5 w-3.5" />
          {formatSalary(job.salaryMin, job.salaryMax)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <JobTypeBadge type={job.jobType} />
        {job.status === 'closed' && (
          <span className="inline-flex items-center rounded-full border border-ink-200 bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-ink-500">
            Closed
          </span>
        )}
        {hasApplied && (
          <span className="inline-flex items-center rounded-full border border-teal-100 bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-600">
            Applied
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-ink-400">{timeAgo(job.createdAt)}</p>
        <Link
          to={`/jobs/${job.id}`}
          className="text-sm font-medium text-ink-700 hover:text-amber-650"
        >
          View details →
        </Link>
      </div>
    </div>
  )
}
