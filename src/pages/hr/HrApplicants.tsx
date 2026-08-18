import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Users, Mail, Phone, MapPin, Briefcase } from 'lucide-react'
import type { Job, Application, SafeUser, ApplicationStage } from '@/types'
import { APPLICATION_STAGES } from '@/types'
import { fetchJobById } from '@/api/jobs'
import { fetchApplicationsByJob, updateApplicationStage } from '@/api/applications'
import { fetchCandidateProfile } from '@/api/users'
import { useToast } from '@/hooks/useToast'
import { StageTracker } from '@/components/StageTracker'
import { LoadingScreen } from '@/components/LoadingScreen'
import { formatDate, initials } from '@/utils/format'

const STAGE_FILTERS: (ApplicationStage | 'All')[] = ['All', ...APPLICATION_STAGES, 'Rejected']

export default function HrApplicants() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [job, setJob] = useState<Job | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [candidates, setCandidates] = useState<Record<string, SafeUser>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [stageFilter, setStageFilter] = useState<ApplicationStage | 'All'>('All')
  const [activeCandidate, setActiveCandidate] = useState<SafeUser | null>(null)

  useEffect(() => {
    if (!id) return
    setIsLoading(true)
    Promise.all([fetchJobById(id), fetchApplicationsByJob(id)])
      .then(async ([jobData, apps]) => {
        setJob(jobData)
        setApplications(apps)
        const profiles = await Promise.all(
          apps.map((a) => fetchCandidateProfile(a.candidateId))
        )
        setCandidates(Object.fromEntries(profiles.map((p) => [p.id, p])))
      })
      .catch(() => showToast('Could not load applicants.', 'error'))
      .finally(() => setIsLoading(false))
  }, [id, showToast])

  const handleStageChange = async (application: Application, stage: ApplicationStage) => {
    const updated = await updateApplicationStage(application.id, stage)
    setApplications((prev) => prev.map((a) => (a.id === application.id ? updated : a)))
    showToast(`Moved to "${stage}"`, 'success')
  }

  const filteredApplications =
    stageFilter === 'All' ? applications : applications.filter((a) => a.stage === stageFilter)

  if (isLoading) return <LoadingScreen label="Loading applicants…" />
  if (!job) return <p className="text-ink-500">Job not found.</p>

  return (
    <div>
      <button
        onClick={() => navigate('/hr/jobs')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800 mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to postings
      </button>

      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900">{job.title}</h1>
        <p className="text-sm text-ink-500 mt-1 flex items-center gap-1.5">
          <Users className="h-4 w-4" />
          {applications.length} applicant{applications.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-5">
        {STAGE_FILTERS.map((stage) => (
          <button
            key={stage}
            onClick={() => setStageFilter(stage)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              stageFilter === stage
                ? 'border-ink-900 bg-ink-900 text-white'
                : 'border-ink-200 text-ink-600 hover:border-ink-400'
            }`}
          >
            {stage}
          </button>
        ))}
      </div>

      {filteredApplications.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-ink-200 py-16 text-center">
          <Users className="h-8 w-8 text-ink-300" />
          <p className="font-medium text-ink-700">No applicants{stageFilter !== 'All' ? ` in "${stageFilter}"` : ''}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredApplications.map((app) => {
            const candidate = candidates[app.candidateId]
            if (!candidate) return null
            return (
              <div key={app.id} className="rounded-lg border border-ink-200 bg-white p-5">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <button
                    onClick={() => setActiveCandidate(candidate)}
                    className="flex items-start gap-3 text-left min-w-0"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink-100 text-sm font-semibold text-ink-700">
                      {initials(candidate.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-ink-900 hover:text-amber-650">
                        {candidate.name}
                      </p>
                      <p className="text-sm text-ink-500">{candidate.headline || 'Candidate'}</p>
                      <p className="text-xs text-ink-400 mt-1">
                        Applied {formatDate(app.appliedAt)}
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:w-[380px] shrink-0">
                    <div className="flex-1">
                      <StageTracker stage={app.stage} compact />
                    </div>
                    <select
                      value={app.stage}
                      onChange={(e) =>
                        handleStageChange(app, e.target.value as ApplicationStage)
                      }
                      className="rounded-md border border-ink-200 px-3 py-1.5 text-sm focus:border-amber-500 focus:outline-none bg-white"
                    >
                      {[...APPLICATION_STAGES, 'Rejected' as ApplicationStage].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {app.coverNote && (
                  <p className="mt-3 text-sm text-ink-600 border-t border-ink-100 pt-3">
                    "{app.coverNote}"
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}

      {activeCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 px-4"
          onClick={() => setActiveCandidate(null)}
        >
          <div
            className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-lg bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-100 text-lg font-semibold text-ink-700">
                {initials(activeCandidate.name)}
              </span>
              <div>
                <p className="font-display font-semibold text-lg text-ink-900">
                  {activeCandidate.name}
                </p>
                <p className="text-sm text-ink-500">{activeCandidate.headline}</p>
              </div>
            </div>

            <div className="space-y-2 text-sm text-ink-600 mb-4">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-ink-400" /> {activeCandidate.email}
              </p>
              {activeCandidate.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-ink-400" /> {activeCandidate.phone}
                </p>
              )}
              {activeCandidate.location && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-ink-400" /> {activeCandidate.location}
                </p>
              )}
              {typeof activeCandidate.experienceYears === 'number' && (
                <p className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-ink-400" />{' '}
                  {activeCandidate.experienceYears} years of experience
                </p>
              )}
            </div>

            {activeCandidate.bio && (
              <p className="text-sm text-ink-600 border-t border-ink-100 pt-4 mb-4">
                {activeCandidate.bio}
              </p>
            )}

            {activeCandidate.skills && activeCandidate.skills.length > 0 && (
              <div className="border-t border-ink-100 pt-4 mb-4">
                <p className="text-xs font-medium text-ink-500 mb-2">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {activeCandidate.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-600"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeCandidate.resumeName && (
              <p className="text-xs text-ink-400 border-t border-ink-100 pt-4">
                Resume on file: {activeCandidate.resumeName}
              </p>
            )}

            <button
              onClick={() => setActiveCandidate(null)}
              className="mt-4 w-full rounded-md border border-ink-200 py-2 text-sm font-medium text-ink-600 hover:bg-ink-50"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <Link to="/hr/jobs" className="mt-4 inline-block text-sm text-ink-500 hover:text-ink-800">
        ← Back to postings
      </Link>
    </div>
  )
}
