import { apiClient } from './client'
import type { Application, ApplicationStage } from '@/types'

export async function fetchApplicationsByCandidate(candidateId: string): Promise<Application[]> {
  const { data } = await apiClient.get<Application[]>('/applications', {
    params: { candidateId, _sort: '-appliedAt' },
  })
  return data
}

export async function fetchApplicationsByJob(jobId: string): Promise<Application[]> {
  const { data } = await apiClient.get<Application[]>('/applications', {
    params: { jobId, _sort: '-appliedAt' },
  })
  return data
}

export async function fetchApplicationsForJobs(jobIds: string[]): Promise<Application[]> {
  if (jobIds.length === 0) return []
  const results = await Promise.all(jobIds.map((id) => fetchApplicationsByJob(id)))
  return results.flat()
}

export async function fetchApplicationForCandidateJob(
  candidateId: string,
  jobId: string
): Promise<Application | null> {
  const { data } = await apiClient.get<Application[]>('/applications', {
    params: { candidateId, jobId },
  })
  return data[0] ?? null
}

export async function createApplication(
  jobId: string,
  candidateId: string,
  coverNote: string
): Promise<Application> {
  const now = new Date().toISOString()
  const { data } = await apiClient.post<Application>('/applications', {
    jobId,
    candidateId,
    coverNote,
    stage: 'Applied' as ApplicationStage,
    appliedAt: now,
    updatedAt: now,
  })
  return data
}

export async function updateApplicationStage(
  id: string,
  stage: ApplicationStage
): Promise<Application> {
  const { data } = await apiClient.patch<Application>(`/applications/${id}`, {
    stage,
    updatedAt: new Date().toISOString(),
  })
  return data
}
