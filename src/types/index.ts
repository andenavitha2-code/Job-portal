export type Role = 'candidate' | 'hr'

export type JobType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Remote'

export type JobStatus = 'open' | 'closed'

export type ApplicationStage =
  | 'Applied'
  | 'Under Review'
  | 'Interview'
  | 'Offer'
  | 'Hired'
  | 'Rejected'

export const APPLICATION_STAGES: ApplicationStage[] = [
  'Applied',
  'Under Review',
  'Interview',
  'Offer',
  'Hired',
]

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: Role
  // Candidate-only fields
  headline?: string
  location?: string
  phone?: string
  bio?: string
  skills?: string[]
  experienceYears?: number
  resumeName?: string
  // HR-only fields
  company?: string
  companyTitle?: string
}

export type SafeUser = Omit<User, 'password'>

export interface Job {
  id: string
  title: string
  company: string
  location: string
  jobType: JobType
  salaryMin: number
  salaryMax: number
  description: string
  responsibilities: string[]
  requirements: string[]
  skills: string[]
  status: JobStatus
  postedBy: string // HR user id
  createdAt: string
}

export interface Application {
  id: string
  jobId: string
  candidateId: string
  stage: ApplicationStage
  coverNote: string
  appliedAt: string
  updatedAt: string
}

export interface SavedJob {
  id: string
  jobId: string
  candidateId: string
  savedAt: string
}

export interface JobFilters {
  search: string
  location: string
  jobType: JobType | ''
  salaryMin: string
  status?: JobStatus | ''
}
