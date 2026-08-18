import { useEffect, useState, useCallback } from 'react'
import { SearchX } from 'lucide-react'
import type { Job, JobFilters, SavedJob, Application } from '@/types'
import { fetchJobs } from '@/api/jobs'
import { fetchSavedJobs, saveJob, unsaveJob } from '@/api/savedJobs'
import { fetchApplicationsByCandidate } from '@/api/applications'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { JobCard } from '@/components/JobCard'
import { JobFiltersPanel } from '@/components/JobFiltersPanel'
import { Pagination } from '@/components/Pagination'
import { LoadingScreen } from '@/components/LoadingScreen'

const PAGE_SIZE = 6

export default function JobsList() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [filters, setFilters] = useState<JobFilters>({
    search: '',
    location: '',
    jobType: '',
    salaryMin: '',
  })
  const [page, setPage] = useState(1)
  const [jobs, setJobs] = useState<Job[]>([])
  const [total, setTotal] = useState(0)
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadJobs = useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await fetchJobs({ ...filters, status: 'open', page, pageSize: PAGE_SIZE })
      setJobs(result.items)
      setTotal(result.total)
    } finally {
      setIsLoading(false)
    }
  }, [filters, page])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  useEffect(() => {
    if (!user) return
    fetchSavedJobs(user.id).then(setSavedJobs)
    fetchApplicationsByCandidate(user.id).then(setApplications)
  }, [user])

  useEffect(() => {
    setPage(1)
  }, [filters])

  const handleToggleSave = async (job: Job) => {
    if (!user) return
    const existing = savedJobs.find((s) => s.jobId === job.id)
    if (existing) {
      await unsaveJob(existing.id)
      setSavedJobs((prev) => prev.filter((s) => s.id !== existing.id))
      showToast('Removed from saved jobs', 'info')
    } else {
      const created = await saveJob(user.id, job.id)
      setSavedJobs((prev) => [created, ...prev])
      showToast('Job saved', 'success')
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Find your next role</h1>
        <p className="text-sm text-ink-500 mt-1">
          {total} open position{total === 1 ? '' : 's'} matching your search
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <div className="lg:sticky lg:top-8 lg:self-start">
          <JobFiltersPanel filters={filters} onChange={setFilters} />
        </div>

        <div>
          {isLoading ? (
            <LoadingScreen label="Loading jobs…" />
          ) : jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-ink-200 py-16 text-center">
              <SearchX className="h-8 w-8 text-ink-300" />
              <p className="font-medium text-ink-700">No jobs match your filters</p>
              <p className="text-sm text-ink-400">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSaved={savedJobs.some((s) => s.jobId === job.id)}
                    onToggleSave={handleToggleSave}
                    hasApplied={applications.some((a) => a.jobId === job.id)}
                  />
                ))}
              </div>
              <div className="mt-6">
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
