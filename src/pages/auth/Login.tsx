import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Briefcase, AlertCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

interface LocationState {
  from?: string
}

export default function Login() {
  const { login, error, clearError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    clearError()
    try {
      const user = await login(email, password)
      const state = location.state as LocationState | null
      const fallback = user.role === 'hr' ? '/hr/jobs' : '/jobs'
      navigate(state?.from || fallback, { replace: true })
    } catch {
      // error is surfaced via context
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (role: 'candidate' | 'hr') => {
    setEmail(role === 'candidate' ? 'candidate@demo.com' : 'hr@demo.com')
    setPassword('password123')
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
          <h1 className="font-display text-lg font-semibold text-ink-900">Welcome back</h1>
          <p className="text-sm text-ink-500 mt-1 mb-5">Sign in to continue to your account.</p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="you@example.com"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-ink-900 py-2.5 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-ink-100">
            <p className="text-xs text-ink-400 mb-2">Try a demo account</p>
            <div className="flex gap-2">
              <button
                onClick={() => fillDemo('candidate')}
                className="flex-1 rounded-md border border-ink-200 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50"
              >
                Candidate demo
              </button>
              <button
                onClick={() => fillDemo('hr')}
                className="flex-1 rounded-md border border-ink-200 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50"
              >
                HR demo
              </button>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-ink-400">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-amber-400 hover:text-amber-300">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
