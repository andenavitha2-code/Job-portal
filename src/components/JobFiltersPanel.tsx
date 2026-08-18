import { Search, X } from 'lucide-react'
import type { JobFilters, JobType } from '@/types'

const JOB_TYPES: JobType[] = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']

const SALARY_FLOORS = [
  { label: 'Any salary', value: '' },
  { label: '₹5L+', value: '500000' },
  { label: '₹10L+', value: '1000000' },
  { label: '₹15L+', value: '1500000' },
  { label: '₹20L+', value: '2000000' },
]

interface JobFiltersPanelProps {
  filters: JobFilters
  onChange: (filters: JobFilters) => void
}

export function JobFiltersPanel({ filters, onChange }: JobFiltersPanelProps) {
  const set = <K extends keyof JobFilters>(key: K, value: JobFilters[K]) =>
    onChange({ ...filters, [key]: value })

  const activeCount = [filters.location, filters.jobType, filters.salaryMin].filter(
    Boolean
  ).length

  const clearAll = () =>
    onChange({ search: filters.search, location: '', jobType: '', salaryMin: '' })

  return (
    <div className="rounded-lg border border-ink-200 bg-white p-4 space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          placeholder="Job title, company, or skill"
          className="w-full rounded-md border border-ink-200 bg-ink-50 py-2.5 pl-9 pr-3 text-sm placeholder:text-ink-400 focus:border-amber-500 focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="location-filter" className="block text-xs font-medium text-ink-500 mb-1.5">
          Location
        </label>
        <input
          id="location-filter"
          type="text"
          value={filters.location}
          onChange={(e) => set('location', e.target.value)}
          placeholder="City or 'Remote'"
          className="w-full rounded-md border border-ink-200 py-2 px-3 text-sm placeholder:text-ink-400 focus:border-amber-500 focus:outline-none"
        />
      </div>

      <div>
        <span className="block text-xs font-medium text-ink-500 mb-1.5">Job type</span>
        <div className="flex flex-wrap gap-1.5">
          {JOB_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => set('jobType', filters.jobType === type ? '' : type)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                filters.jobType === type
                  ? 'border-ink-900 bg-ink-900 text-white'
                  : 'border-ink-200 text-ink-600 hover:border-ink-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="salary-filter" className="block text-xs font-medium text-ink-500 mb-1.5">
          Minimum salary
        </label>
        <select
          id="salary-filter"
          value={filters.salaryMin}
          onChange={(e) => set('salaryMin', e.target.value)}
          className="w-full rounded-md border border-ink-200 py-2 px-3 text-sm focus:border-amber-500 focus:outline-none bg-white"
        >
          {SALARY_FLOORS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {activeCount > 0 && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-rose-600"
        >
          <X className="h-3.5 w-3.5" />
          Clear filters ({activeCount})
        </button>
      )}
    </div>
  )
}
