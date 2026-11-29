export interface Todo {
  _id: string
  title: string
  type: 'home' | 'personal' | 'work'
  completed: boolean
  dueDate?: string
  createdAt?: string
}

export const TODO_TYPES = ['home', 'personal', 'work'] as const
export type TodoType = (typeof TODO_TYPES)[number]
