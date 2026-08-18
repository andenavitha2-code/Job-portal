import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, X } from 'lucide-react'
import type { Job, JobType } from '@/types'
import { createJob, fetchJobById, updateJob } from '@/api/jobs'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { LoadingScreen } from '@/components/LoadingScreen'

const JOB_TYPES: JobType[] = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']

function ListEditor({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string
  items: string[]
  onChange: (items: string[]) => void
  placeholder: string
}) {
  const [draft, setDraft] = useState('')

  const add = () => {
    const trimmed = draft.trim()
    if (trimmed) onChange([...items, trimmed])
    setDraft('')
  }

  return (
    <div>
      <span className="block text-xs font-medium text-ink-600 mb-1.5">{label}</span>
      <ul className="space-y-1.5 mb-2">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex items-start justify-between gap-2 rounded-md bg-ink-50 px-3 py-2 text-sm text-ink-700"
          >
            <span>{item}</span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, idx) => idx !== i))}
              aria-label={`Remove item ${i + 1}`}
              className="shrink-0 text-ink-400 hover:text-rose-600"
            >
              <X className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-md border border-ink-200 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1 rounded-md border border-ink-200 px-3 py-2 text-sm font-medium text-ink-600 hover:bg-ink-50"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
    </div>
  )
}

export default function HrJobForm() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [jobType, setJobType] = useState<JobType>('Full-time')
  const [salaryMin, setSalaryMin] = useState('')
  const [salaryMax, setSalaryMax] = useState('')
  const [description, setDescription] = useState('')
  const [responsibilities, setResponsibilities] = useState<string[]>([])
  const [requirements, setRequirements] = useState<string[]>([])
  const [skills, setSkills] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    fetchJobById(id)
      .then((job) => {
        setTitle(job.title)
        setLocation(job.location)
        setJobType(job.jobType)
        setSalaryMin(String(job.salaryMin))
        setSalaryMax(String(job.salaryMax))
        setDescription(job.description)
        setResponsibilities(job.responsibilities)
        setRequirements(job.requirements)
        setSkills(job.skills)
      })
      .catch(() => showToast('Could not load this job posting.', 'error'))
      .finally(() => setIsLoading(false))
  }, [id, showToast])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    try {
      const payload = {
        title,
        company: user.company || user.name,
        location,
        jobType,
        salaryMin: Number(salaryMin) || 0,
        salaryMax: Number(salaryMax) || 0,
        description,
        responsibilities,
        requirements,
        skills,
      }

      if (isEdit && id) {
        await updateJob(id, payload)
        showToast('Job posting updated', 'success')
      } else {
        const created: Omit<Job, 'id' | 'createdAt'> = {
          ...payload,
          status: 'open',
          postedBy: user.id,
        }
        await createJob(created)
        showToast('Job posting created', 'success')
      }
      navigate('/hr/jobs')
    } catch {
      showToast('Something went wrong saving this posting.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) return <LoadingScreen label="Loading job posting…" />

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate('/hr/jobs')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800 mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to postings
      </button>

      <h1 className="font-display text-2xl font-semibold text-ink-900 mb-6">
        {isEdit ? 'Edit job posting' : 'Create job posting'}
      </h1>

      <form onSubmit={handleSubmit} className="rounded-lg border border-ink-200 bg-white p-6 space-y-5">
        <div>
          <label htmlFor="title" className="block text-xs font-medium text-ink-600 mb-1.5">
            Job title
          </label>
          <input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="location" className="block text-xs font-medium text-ink-600 mb-1.5">
              Location
            </label>
            <input
              id="location"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or 'Remote'"
              className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="jobType" className="block text-xs font-medium text-ink-600 mb-1.5">
              Job type
            </label>
            <select
              id="jobType"
              value={jobType}
              onChange={(e) => setJobType(e.target.value as JobType)}
              className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none bg-white"
            >
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="salaryMin" className="block text-xs font-medium text-ink-600 mb-1.5">
              Minimum salary (₹/yr)
            </label>
            <input
              id="salaryMin"
              type="number"
              required
              min={0}
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="salaryMax" className="block text-xs font-medium text-ink-600 mb-1.5">
              Maximum salary (₹/yr)
            </label>
            <input
              id="salaryMax"
              type="number"
              required
              min={0}
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-xs font-medium text-ink-600 mb-1.5">
            Description
          </label>
          <textarea
            id="description"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
          />
        </div>

        <ListEditor
          label="Responsibilities"
          items={responsibilities}
          onChange={setResponsibilities}
          placeholder="Add a responsibility and press Enter"
        />
        <ListEditor
          label="Requirements"
          items={requirements}
          onChange={setRequirements}
          placeholder="Add a requirement and press Enter"
        />
        <ListEditor
          label="Skills"
          items={skills}
          onChange={setSkills}
          placeholder="Add a skill and press Enter"
        />

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-ink-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
          >
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create posting'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/hr/jobs')}
            className="rounded-md border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-600 hover:bg-ink-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
