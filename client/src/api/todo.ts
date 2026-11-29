import { request } from './request'
import type { Todo, TodoType } from '../types/todo'

export interface NewTodo {
  title: string
  type?: TodoType
  dueDate?: string // "YYYY-MM-DD" or an ISO string
}

// Get all todos
export const getTodos = async (): Promise<Todo[]> => {
  const { todos } = await request<{ todos: Todo[] }>('/api/todos')
  return todos
}

// Create todo
export const createTodo = async (values: NewTodo): Promise<Todo> => {
  const { todo } = await request<{ todo: Todo }>('/api/todos', {
    method: 'POST',
    body: JSON.stringify(values),
  })
  return todo
}

// Delete todo
export const deleteTodo = (id: string) =>
  request<unknown>(`/api/todos/${id}`, { method: 'DELETE' })

// Only the fields you send are changed. The server validates each one.
export interface TodoUpdates {
  title?: string
  type?: Todo['type']
  completed?: boolean
  dueDate?: string
}

// Edit todo
export const updateTodo = async (
  id: string,
  updates: TodoUpdates,
): Promise<Todo> => {
  const { todo } = await request<{ todo: Todo }>(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
  return todo
}
