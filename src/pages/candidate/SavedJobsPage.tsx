import { useEffect, useState } from 'react'
import { Bookmark } from 'lucide-react'
import type { Job, SavedJob, Application } from '@/types'
import { fetchSavedJobs, unsaveJob } from '@/api/savedJobs'
import { fetchJobsByIds } from '@/api/jobs'
import { fetchApplicationsByCandidate } from '@/api/applications'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { JobCard } from '@/components/JobCard'
import { LoadingScreen } from '@/components/LoadingScreen'

export default function SavedJobsPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    load()
  }, [user])

  const load = async () => {
    if (!user) return
    setIsLoading(true)
    try {
      const [saved, apps] = await Promise.all([
        fetchSavedJobs(user.id),
        fetchApplicationsByCandidate(user.id),
      ])
      setSavedJobs(saved)
      setApplications(apps)
      const jobsData = await fetchJobsByIds(saved.map((s) => s.jobId))
      setJobs(jobsData)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUnsave = async (job: Job) => {
    const entry = savedJobs.find((s) => s.jobId === job.id)
    if (!entry) return
    await unsaveJob(entry.id)
    setSavedJobs((prev) => prev.filter((s) => s.id !== entry.id))
    setJobs((prev) => prev.filter((j) => j.id !== job.id))
    showToast('Removed from saved jobs', 'info')
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Saved jobs</h1>
        <p className="text-sm text-ink-500 mt-1">Roles you've bookmarked to review later</p>
      </div>

      {isLoading ? (
        <LoadingScreen label="Loading saved jobs…" />
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-ink-200 py-16 text-center">
          <Bookmark className="h-8 w-8 text-ink-300" />
          <p className="font-medium text-ink-700">No saved jobs yet</p>
          <p className="text-sm text-ink-400">
            Tap the bookmark icon on any listing to save it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved
              onToggleSave={handleUnsave}
              hasApplied={applications.some((a) => a.jobId === job.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
