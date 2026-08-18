import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, MapPin } from 'lucide-react'
import type { Job, Application } from '@/types'
import { fetchApplicationsByCandidate } from '@/api/applications'
import { fetchJobsByIds } from '@/api/jobs'
import { useAuth } from '@/hooks/useAuth'
import { StageTracker } from '@/components/StageTracker'
import { LoadingScreen } from '@/components/LoadingScreen'
import { formatDate, formatSalary } from '@/utils/format'

export default function ApplicationsPage() {
  const { user } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [jobsById, setJobsById] = useState<Record<string, Job>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setIsLoading(true)
    fetchApplicationsByCandidate(user.id)
      .then(async (apps) => {
        setApplications(apps)
        const jobs = await fetchJobsByIds(apps.map((a) => a.jobId))
        setJobsById(Object.fromEntries(jobs.map((j) => [j.id, j])))
      })
      .finally(() => setIsLoading(false))
  }, [user])

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900">My applications</h1>
        <p className="text-sm text-ink-500 mt-1">Track the status of every role you've applied to</p>
      </div>

      {isLoading ? (
        <LoadingScreen label="Loading applications…" />
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-ink-200 py-16 text-center">
          <ClipboardList className="h-8 w-8 text-ink-300" />
          <p className="font-medium text-ink-700">No applications yet</p>
          <p className="text-sm text-ink-400">Jobs you apply to will show up here.</p>
          <Link
            to="/jobs"
            className="mt-1 rounded-md bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800"
          >
            Browse jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const job = jobsById[app.jobId]
            if (!job) return null
            return (
              <div key={app.id} className="rounded-lg border border-ink-200 bg-white p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="min-w-0">
                    <Link to={`/jobs/${job.id}`}>
                      <h3 className="font-display font-semibold text-ink-900 hover:text-amber-650">
                        {job.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-ink-500 mt-0.5">{job.company}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </span>
                      <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                      <span>Applied {formatDate(app.appliedAt)}</span>
                    </div>
                  </div>
                  <div className="sm:w-64 shrink-0">
                    <StageTracker stage={app.stage} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
