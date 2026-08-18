import { apiClient } from './client'
import type { Role, SafeUser, User } from '@/types'

function stripPassword(user: User): SafeUser {
  const { password: _password, ...safe } = user
  return safe
}

export async function login(email: string, password: string): Promise<SafeUser> {
  const { data } = await apiClient.get<User[]>('/users', {
    params: { email },
  })
  const user = data.find((u) => u.email.toLowerCase() === email.toLowerCase())
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password.')
  }
  return stripPassword(user)
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  role: Role
  company?: string
}

export async function register(payload: RegisterPayload): Promise<SafeUser> {
  const { data: existing } = await apiClient.get<User[]>('/users', {
    params: { email: payload.email },
  })
  if (existing.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
    throw new Error('An account with this email already exists.')
  }

  const newUser: Omit<User, 'id'> = {
    name: payload.name,
    email: payload.email,
    password: payload.password,
    role: payload.role,
    ...(payload.role === 'candidate'
      ? { headline: '', location: '', phone: '', bio: '', skills: [], experienceYears: 0 }
      : { company: payload.company || '', companyTitle: '' }),
  }

  const { data } = await apiClient.post<User>('/users', newUser)
  return stripPassword(data)
}

export async function fetchUserById(id: string): Promise<SafeUser> {
  const { data } = await apiClient.get<User>(`/users/${id}`)
  return stripPassword(data)
}
