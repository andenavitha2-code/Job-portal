import { apiClient } from './client'
import type { Job, JobFilters } from '@/types'

export interface PagedResult<T> {
  items: T[]
  total: number
}

export interface FetchJobsOptions extends Partial<JobFilters> {
  page?: number
  pageSize?: number
  postedBy?: string
}

/**
 * json-server's operators cover structured fields (jobType, status,
 * postedBy, salaryMax_gte) but not free-text search across multiple
 * fields. So: filter structured fields server-side, fetch the full
 * matching set (small mock dataset), apply search/location client-side,
 * then paginate in memory. This keeps totals and page slices correct
 * for every combination of filters instead of paginating before the
 * text filters are applied.
 */
export async function fetchJobs(options: FetchJobsOptions = {}): Promise<PagedResult<Job>> {
  const { page = 1, pageSize = 6, search, location, jobType, salaryMin, status, postedBy } = options

  const params: Record<string, string | number> = {
    _sort: '-createdAt',
  }
  if (jobType) params.jobType = jobType
  if (status) params.status = status
  if (postedBy) params.postedBy = postedBy
  if (salaryMin) params.salaryMax_gte = salaryMin

  const { data } = await apiClient.get<Job[]>('/jobs', { params })

  let filtered = data
  if (search) {
    const q = search.toLowerCase()
    filtered = filtered.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q))
    )
  }
  if (location) {
    const q = location.toLowerCase()
    filtered = filtered.filter((j) => j.location.toLowerCase().includes(q))
  }

  const total = filtered.length
  const start = (page - 1) * pageSize
  const items = filtered.slice(start, start + pageSize)

  return { items, total }
}

export async function fetchAllJobs(options: FetchJobsOptions = {}): Promise<Job[]> {
  const { data } = await apiClient.get<Job[]>('/jobs', {
    params: {
      ...(options.postedBy ? { postedBy: options.postedBy } : {}),
      ...(options.status ? { status: options.status } : {}),
      _sort: '-createdAt',
    },
  })
  return data
}

export async function fetchJobById(id: string): Promise<Job> {
  const { data } = await apiClient.get<Job>(`/jobs/${id}`)
  return data
}

export async function createJob(job: Omit<Job, 'id' | 'createdAt'>): Promise<Job> {
  const { data } = await apiClient.post<Job>('/jobs', {
    ...job,
    createdAt: new Date().toISOString(),
  })
  return data
}

export async function updateJob(id: string, updates: Partial<Job>): Promise<Job> {
  const { data } = await apiClient.patch<Job>(`/jobs/${id}`, updates)
  return data
}

export async function deleteJob(id: string): Promise<void> {
  await apiClient.delete(`/jobs/${id}`)
}

export async function fetchJobsByIds(ids: string[]): Promise<Job[]> {
  if (ids.length === 0) return []
  const results = await Promise.all(ids.map((id) => fetchJobById(id).catch(() => null)))
  return results.filter((j): j is Job => j !== null)
}
