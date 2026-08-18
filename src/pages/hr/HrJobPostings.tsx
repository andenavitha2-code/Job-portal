import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Briefcase, Users, Pencil, Ban, PlayCircle, Trash2 } from 'lucide-react'
import type { Job, Application } from '@/types'
import { fetchAllJobs, updateJob, deleteJob } from '@/api/jobs'
import { fetchApplicationsForJobs } from '@/api/applications'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { JobTypeBadge } from '@/components/JobTypeBadge'
import { LoadingScreen } from '@/components/LoadingScreen'
import { formatSalary, formatDate } from '@/utils/format'

export default function HrJobPostings() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [jobs, setJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const load = async () => {
    if (!user) return
    setIsLoading(true)
    try {
      const jobsData = await fetchAllJobs({ postedBy: user.id })
      setJobs(jobsData)
      const apps = await fetchApplicationsForJobs(jobsData.map((j) => j.id))
      setApplications(apps)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const applicantCount = (jobId: string) => applications.filter((a) => a.jobId === jobId).length

  const toggleStatus = async (job: Job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open'
    const updated = await updateJob(job.id, { status: nextStatus })
    setJobs((prev) => prev.map((j) => (j.id === job.id ? updated : j)))
    showToast(nextStatus === 'closed' ? 'Job posting closed' : 'Job posting reopened', 'info')
  }

  const handleDelete = async (jobId: string) => {
    await deleteJob(jobId)
    setJobs((prev) => prev.filter((j) => j.id !== jobId))
    setConfirmDeleteId(null)
    showToast('Job posting deleted', 'info')
  }

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900">Job postings</h1>
          <p className="text-sm text-ink-500 mt-1">Create and manage your open roles</p>
        </div>
        <Link
          to="/hr/jobs/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-ink-900 hover:bg-amber-400 shrink-0"
        >
          <Plus className="h-4 w-4" />
          New posting
        </Link>
      </div>

      {isLoading ? (
        <LoadingScreen label="Loading job postings…" />
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-ink-200 py-16 text-center">
          <Briefcase className="h-8 w-8 text-ink-300" />
          <p className="font-medium text-ink-700">No job postings yet</p>
          <p className="text-sm text-ink-400">Create your first posting to start receiving applicants.</p>
          <Link
            to="/hr/jobs/new"
            className="mt-1 rounded-md bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800"
          >
            Create posting
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job.id} className="rounded-lg border border-ink-200 bg-white p-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-semibold text-ink-900">{job.title}</h3>
                    <JobTypeBadge type={job.jobType} />
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        job.status === 'open'
                          ? 'border-teal-100 bg-teal-50 text-teal-600'
                          : 'border-ink-200 bg-ink-100 text-ink-500'
                      }`}
                    >
                      {job.status === 'open' ? 'Open' : 'Closed'}
                    </span>
                  </div>
                  <p className="text-sm text-ink-500 mt-1">
                    {job.location} · {formatSalary(job.salaryMin, job.salaryMax)}
                  </p>
                  <p className="text-xs text-ink-400 mt-1">Posted {formatDate(job.createdAt)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    to={`/hr/jobs/${job.id}/applicants`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-600 hover:bg-ink-50"
                  >
                    <Users className="h-4 w-4" />
                    {applicantCount(job.id)} applicant{applicantCount(job.id) === 1 ? '' : 's'}
                  </Link>
                  <Link
                    to={`/hr/jobs/${job.id}/edit`}
                    aria-label="Edit posting"
                    className="inline-flex items-center justify-center rounded-md border border-ink-200 p-2 text-ink-600 hover:bg-ink-50"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => toggleStatus(job)}
                    aria-label={job.status === 'open' ? 'Close posting' : 'Reopen posting'}
                    className="inline-flex items-center justify-center rounded-md border border-ink-200 p-2 text-ink-600 hover:bg-ink-50"
                  >
                    {job.status === 'open' ? (
                      <Ban className="h-4 w-4" />
                    ) : (
                      <PlayCircle className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(job.id)}
                    aria-label="Delete posting"
                    className="inline-flex items-center justify-center rounded-md border border-ink-200 p-2 text-ink-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 px-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5">
            <h2 className="font-display font-semibold text-ink-900">Delete this posting?</h2>
            <p className="text-sm text-ink-500 mt-1.5">
              This will permanently remove the job posting. This action can't be undone.
            </p>
            <div className="mt-4 flex gap-2 justify-end">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-md border border-ink-200 px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
