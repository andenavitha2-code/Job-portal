import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Wallet, Bookmark, BookmarkCheck, Building2 } from 'lucide-react'
import type { Job, Application, SavedJob } from '@/types'
import { fetchJobById } from '@/api/jobs'
import { fetchApplicationForCandidateJob, createApplication } from '@/api/applications'
import { fetchSavedJobs, saveJob, unsaveJob } from '@/api/savedJobs'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { JobTypeBadge } from '@/components/JobTypeBadge'
import { StageTracker } from '@/components/StageTracker'
import { LoadingScreen } from '@/components/LoadingScreen'
import { formatSalary, formatDate } from '@/utils/format'

export default function JobDetails() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [job, setJob] = useState<Job | null>(null)
  const [application, setApplication] = useState<Application | null>(null)
  const [savedJob, setSavedJob] = useState<SavedJob | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showApplyForm, setShowApplyForm] = useState(false)
  const [coverNote, setCoverNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id || !user) return
    setIsLoading(true)
    Promise.all([
      fetchJobById(id),
      fetchApplicationForCandidateJob(user.id, id),
      fetchSavedJobs(user.id),
    ])
      .then(([jobData, applicationData, saved]) => {
        setJob(jobData)
        setApplication(applicationData)
        setSavedJob(saved.find((s) => s.jobId === id) ?? null)
      })
      .catch(() => showToast('Could not load this job.', 'error'))
      .finally(() => setIsLoading(false))
  }, [id, user, showToast])

  const handleToggleSave = async () => {
    if (!user || !job) return
    if (savedJob) {
      await unsaveJob(savedJob.id)
      setSavedJob(null)
      showToast('Removed from saved jobs', 'info')
    } else {
      const created = await saveJob(user.id, job.id)
      setSavedJob(created)
      showToast('Job saved', 'success')
    }
  }

  const handleApply = async () => {
    if (!user || !job) return
    setSubmitting(true)
    try {
      const created = await createApplication(job.id, user.id, coverNote)
      setApplication(created)
      setShowApplyForm(false)
      showToast('Application submitted!', 'success')
    } catch {
      showToast('Something went wrong submitting your application.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) return <LoadingScreen label="Loading job…" />
  if (!job) return <p className="text-ink-500">Job not found.</p>

  return (
    <div className="max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800 mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="rounded-lg border border-ink-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-semibold text-ink-900">{job.title}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-500">
              <Building2 className="h-4 w-4" />
              {job.company}
            </p>
          </div>
          <button
            onClick={handleToggleSave}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-600 hover:bg-ink-50"
          >
            {savedJob ? (
              <>
                <BookmarkCheck className="h-4 w-4 text-amber-500" /> Saved
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" /> Save
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-ink-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="h-4 w-4 text-ink-400" />
            {formatSalary(job.salaryMin, job.salaryMax)}
          </span>
          <JobTypeBadge type={job.jobType} />
          {job.status === 'closed' && (
            <span className="inline-flex items-center rounded-full border border-ink-200 bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-ink-500">
              Closed
            </span>
          )}
        </div>

        <p className="mt-2 text-xs text-ink-400">Posted {formatDate(job.createdAt)}</p>

        <hr className="my-5 border-ink-100" />

        <section>
          <h2 className="font-display font-semibold text-ink-900 mb-2">About this role</h2>
          <p className="text-sm text-ink-600 leading-relaxed">{job.description}</p>
        </section>

        <section className="mt-5">
          <h2 className="font-display font-semibold text-ink-900 mb-2">Responsibilities</h2>
          <ul className="space-y-1.5">
            {job.responsibilities.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm text-ink-600">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ink-400" />
                {r}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-5">
          <h2 className="font-display font-semibold text-ink-900 mb-2">Requirements</h2>
          <ul className="space-y-1.5">
            {job.requirements.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm text-ink-600">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ink-400" />
                {r}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-5">
          <h2 className="font-display font-semibold text-ink-900 mb-2">Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {job.skills.map((s) => (
              <span
                key={s}
                className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-600"
              >
                {s}
              </span>
            ))}
          </div>
        </section>

        <hr className="my-5 border-ink-100" />

        {application ? (
          <div className="rounded-md border border-ink-100 bg-ink-50 p-4">
            <p className="text-sm font-medium text-ink-800 mb-3">
              You applied on {formatDate(application.appliedAt)}
            </p>
            <StageTracker stage={application.stage} />
          </div>
        ) : job.status === 'closed' ? (
          <p className="text-sm text-ink-500">
            This role is no longer accepting applications.
          </p>
        ) : showApplyForm ? (
          <div>
            <label htmlFor="cover-note" className="block text-sm font-medium text-ink-700 mb-1.5">
              Add a short note for the hiring team (optional)
            </label>
            <textarea
              id="cover-note"
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Tell them why you're a great fit…"
              className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
            <div className="mt-3 flex gap-2">
              <button
                onClick={handleApply}
                disabled={submitting}
                className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-ink-900 hover:bg-amber-400 disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit application'}
              </button>
              <button
                onClick={() => setShowApplyForm(false)}
                className="rounded-md border border-ink-200 px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-50"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowApplyForm(true)}
            className="rounded-md bg-ink-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink-800"
          >
            Apply now
          </button>
        )}
      </div>

      <Link to="/jobs" className="mt-4 inline-block text-sm text-ink-500 hover:text-ink-800">
        ← Back to all jobs
      </Link>
    </div>
  )
}
