import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import type { Job, Application, SafeUser, ApplicationStage } from '@/types'
import { APPLICATION_STAGES } from '@/types'
import { fetchAllJobs } from '@/api/jobs'
import { fetchApplicationsForJobs, updateApplicationStage } from '@/api/applications'
import { fetchCandidateProfile } from '@/api/users'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { LoadingScreen } from '@/components/LoadingScreen'
import { initials } from '@/utils/format'

const BOARD_STAGES: ApplicationStage[] = [...APPLICATION_STAGES, 'Rejected']

const COLUMN_STYLES: Record<ApplicationStage, string> = {
  Applied: 'border-t-ink-400',
  'Under Review': 'border-t-amber-500',
  Interview: 'border-t-amber-500',
  Offer: 'border-t-teal-500',
  Hired: 'border-t-teal-600',
  Rejected: 'border-t-rose-500',
}

export default function HrPipeline() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [jobs, setJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [candidates, setCandidates] = useState<Record<string, SafeUser>>({})
  const [jobFilter, setJobFilter] = useState<string>('All')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setIsLoading(true)
    fetchAllJobs({ postedBy: user.id })
      .then(async (jobsData) => {
        setJobs(jobsData)
        const apps = await fetchApplicationsForJobs(jobsData.map((j) => j.id))
        setApplications(apps)
        const uniqueCandidateIds = [...new Set(apps.map((a) => a.candidateId))]
        const profiles = await Promise.all(uniqueCandidateIds.map(fetchCandidateProfile))
        setCandidates(Object.fromEntries(profiles.map((p) => [p.id, p])))
      })
      .catch(() => showToast('Could not load the pipeline.', 'error'))
      .finally(() => setIsLoading(false))
  }, [user, showToast])

  const jobsById = useMemo(() => Object.fromEntries(jobs.map((j) => [j.id, j])), [jobs])

  const visibleApplications =
    jobFilter === 'All' ? applications : applications.filter((a) => a.jobId === jobFilter)

  const handleMove = async (application: Application, stage: ApplicationStage) => {
    const updated = await updateApplicationStage(application.id, stage)
    setApplications((prev) => prev.map((a) => (a.id === application.id ? updated : a)))
    showToast(`Moved to "${stage}"`, 'success')
  }

  if (isLoading) return <LoadingScreen label="Loading pipeline…" />

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Recruitment pipeline</h1>
        <p className="text-sm text-ink-500 mt-1">
          Every applicant across your postings, grouped by stage
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-ink-200 py-16 text-center">
          <Users className="h-8 w-8 text-ink-300" />
          <p className="font-medium text-ink-700">No postings yet</p>
          <p className="text-sm text-ink-400">Create a job posting to start building your pipeline.</p>
          <Link
            to="/hr/jobs/new"
            className="mt-1 rounded-md bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800"
          >
            Create posting
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="rounded-md border border-ink-200 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none bg-white"
            >
              <option value="All">All postings</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 overflow-x-auto">
            {BOARD_STAGES.map((stage) => {
              const stageApps = visibleApplications.filter((a) => a.stage === stage)
              return (
                <div
                  key={stage}
                  className={`rounded-lg border border-ink-200 border-t-4 bg-ink-50/50 p-3 min-w-0 ${COLUMN_STYLES[stage]}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-600">
                      {stage}
                    </h2>
                    <span className="text-xs font-medium text-ink-400">{stageApps.length}</span>
                  </div>

                  <div className="space-y-2">
                    {stageApps.map((app) => {
                      const candidate = candidates[app.candidateId]
                      const job = jobsById[app.jobId]
                      if (!candidate || !job) return null
                      return (
                        <div
                          key={app.id}
                          className="rounded-md border border-ink-200 bg-white p-3 space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-100 text-[10px] font-semibold text-ink-700">
                              {initials(candidate.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-ink-900">
                                {candidate.name}
                              </p>
                              <p className="truncate text-[11px] text-ink-400">{job.title}</p>
                            </div>
                          </div>
                          <select
                            value={app.stage}
                            onChange={(e) =>
                              handleMove(app, e.target.value as ApplicationStage)
                            }
                            className="w-full rounded-md border border-ink-200 px-2 py-1 text-xs focus:border-amber-500 focus:outline-none bg-white"
                          >
                            {BOARD_STAGES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
