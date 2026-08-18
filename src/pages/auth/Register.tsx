import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Briefcase, AlertCircle, UserRound, Building2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import type { Role } from '@/types'

export default function Register() {
  const { register, error, clearError } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState<Role>('candidate')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [company, setCompany] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    clearError()
    try {
      const user = await register({ name, email, password, role, company })
      navigate(user.role === 'hr' ? '/hr/jobs' : '/jobs', { replace: true })
    } catch {
      // surfaced via context
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-950 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 font-display font-semibold text-xl text-white mb-8">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500 text-ink-900">
            <Briefcase className="h-5 w-5" />
          </span>
          Portway
        </div>

        <div className="rounded-xl bg-white p-6 shadow-xl">
          <h1 className="font-display text-lg font-semibold text-ink-900">Create your account</h1>
          <p className="text-sm text-ink-500 mt-1 mb-5">Choose your role to get started.</p>

          <div className="grid grid-cols-2 gap-2 mb-5">
            <button
              type="button"
              onClick={() => setRole('candidate')}
              className={`flex flex-col items-center gap-1.5 rounded-md border py-3 text-xs font-medium transition-colors ${
                role === 'candidate'
                  ? 'border-amber-500 bg-amber-50 text-amber-650'
                  : 'border-ink-200 text-ink-500 hover:border-ink-300'
              }`}
            >
              <UserRound className="h-4.5 w-4.5" />
              Candidate
            </button>
            <button
              type="button"
              onClick={() => setRole('hr')}
              className={`flex flex-col items-center gap-1.5 rounded-md border py-3 text-xs font-medium transition-colors ${
                role === 'hr'
                  ? 'border-amber-500 bg-amber-50 text-amber-650'
                  : 'border-ink-200 text-ink-500 hover:border-ink-300'
              }`}
            >
              <Building2 className="h-4.5 w-4.5" />
              HR / Recruiter
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-ink-600 mb-1.5">
                Full name
              </label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            {role === 'hr' && (
              <div>
                <label htmlFor="company" className="block text-xs font-medium text-ink-600 mb-1.5">
                  Company
                </label>
                <input
                  id="company"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-ink-600 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-xs font-medium text-ink-600 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-ink-900 py-2.5 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-ink-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-amber-400 hover:text-amber-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
