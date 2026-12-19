import { request } from './request'
import type { User, UserInput } from '../types/user'

// Get all users
export const getUsers = async (): Promise<User[]> => {
  const { users } = await request<{ users: User[] }>('/api/users')
  return users
}

// Create user
export const createUser = async (values: UserInput): Promise<User> => {
  const { user } = await request<{ user: User }>('/api/users', {
    method: 'POST',
    body: JSON.stringify(values),
  })
  return user
}

// Update user
export const updateUser = async (
  id: string,
  values: UserInput,
): Promise<User> => {
  const { user } = await request<{ user: User }>(`/api/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(values),
  })
  return user
}

// Delete user
export const deleteUser = (id: string) =>
  request<unknown>(`/api/users/${id}`, { method: 'DELETE' })
