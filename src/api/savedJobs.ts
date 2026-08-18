import { apiClient } from './client'
import type { SavedJob } from '@/types'

export async function fetchSavedJobs(candidateId: string): Promise<SavedJob[]> {
  const { data } = await apiClient.get<SavedJob[]>('/savedJobs', {
    params: { candidateId, _sort: '-savedAt' },
  })
  return data
}

export async function saveJob(candidateId: string, jobId: string): Promise<SavedJob> {
  const { data } = await apiClient.post<SavedJob>('/savedJobs', {
    candidateId,
    jobId,
    savedAt: new Date().toISOString(),
  })
  return data
}

export async function unsaveJob(savedJobId: string): Promise<void> {
  await apiClient.delete(`/savedJobs/${savedJobId}`)
}
