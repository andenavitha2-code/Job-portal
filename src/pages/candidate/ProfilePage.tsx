import { useState, type FormEvent } from 'react'
import { FileText, Plus, X } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { updateProfile } from '@/api/users'
import { initials } from '@/utils/format'

export default function ProfilePage() {
  const { user, updateSessionUser } = useAuth()
  const { showToast } = useToast()

  const [headline, setHeadline] = useState(user?.headline ?? '')
  const [location, setLocation] = useState(user?.location ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [experienceYears, setExperienceYears] = useState(user?.experienceYears ?? 0)
  const [skills, setSkills] = useState<string[]>(user?.skills ?? [])
  const [skillInput, setSkillInput] = useState('')
  const [resumeName, setResumeName] = useState(user?.resumeName ?? '')
  const [saving, setSaving] = useState(false)

  if (!user) return null

  const addSkill = () => {
    const trimmed = skillInput.trim()
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed])
    }
    setSkillInput('')
  }

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill))
  }

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setResumeName(file.name)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await updateProfile(user.id, {
        headline,
        location,
        phone,
        bio,
        experienceYears,
        skills,
        resumeName,
      })
      updateSessionUser(updated)
      showToast('Profile updated', 'success')
    } catch {
      showToast('Could not update your profile.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Your profile</h1>
        <p className="text-sm text-ink-500 mt-1">
          Keep this up to date — it's what recruiters see when you apply
        </p>
      </div>

      <div className="rounded-lg border border-ink-200 bg-white p-6">
        <div className="flex items-center gap-4 mb-6">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-lg font-semibold text-ink-900">
            {initials(user.name)}
          </span>
          <div>
            <p className="font-display font-semibold text-ink-900">{user.name}</p>
            <p className="text-sm text-ink-500">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="headline" className="block text-xs font-medium text-ink-600 mb-1.5">
              Headline
            </label>
            <input
              id="headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Frontend Engineer"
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
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, Country"
                className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-xs font-medium text-ink-600 mb-1.5">
                Phone
              </label>
              <input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="experience" className="block text-xs font-medium text-ink-600 mb-1.5">
              Years of experience
            </label>
            <input
              id="experience"
              type="number"
              min={0}
              max={50}
              value={experienceYears}
              onChange={(e) => setExperienceYears(Number(e.target.value))}
              className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bio" className="block text-xs font-medium text-ink-600 mb-1.5">
              About you
            </label>
            <textarea
              id="bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-md border border-ink-200 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-ink-600 mb-1.5">Skills</span>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full bg-ink-100 pl-2.5 pr-1.5 py-1 text-xs font-medium text-ink-600"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded-full p-0.5 hover:bg-ink-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addSkill()
                  }
                }}
                placeholder="Add a skill and press Enter"
                className="flex-1 rounded-md border border-ink-200 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex items-center gap-1 rounded-md border border-ink-200 px-3 py-2 text-sm font-medium text-ink-600 hover:bg-ink-50"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-ink-600 mb-1.5">Resume</span>
            <label className="flex items-center gap-3 rounded-md border border-dashed border-ink-300 px-4 py-3 cursor-pointer hover:border-amber-400">
              <FileText className="h-5 w-5 text-ink-400" />
              <span className="text-sm text-ink-600">
                {resumeName || 'Upload a resume (PDF, DOCX)'}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-ink-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  )
}
