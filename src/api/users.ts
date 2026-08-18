import { apiClient } from './client'
import type { SafeUser, User } from '@/types'

function stripPassword(user: User): SafeUser {
  const { password: _password, ...safe } = user
  return safe
}

export async function updateProfile(id: string, updates: Partial<User>): Promise<SafeUser> {
  const { data } = await apiClient.patch<User>(`/users/${id}`, updates)
  return stripPassword(data)
}

export async function fetchCandidateProfile(id: string): Promise<SafeUser> {
  const { data } = await apiClient.get<User>(`/users/${id}`)
  return stripPassword(data)
}
