import { useState, useEffect, useRef } from 'react'
import type { FormEvent } from 'react'
import { TODO_TYPES } from '../../types/todo'
import type { Todo, TodoType } from '../../types/todo'
import type { NewTodo } from '../../api/todo'

interface TodoFormProps {
  isOpen: boolean
  todo: Todo | null
  onSubmit: (values: NewTodo) => Promise<void>
  onCancel: () => void
}

export default function TodoForm({
  isOpen,
  todo,
  onSubmit,
  onCancel,
}: TodoFormProps) {
  const [title, setTitle] = useState(todo?.title ?? '')
  const [type, setType] = useState<TodoType>(todo?.type ?? 'home')
  const [dueDate, setDueDate] = useState(todo?.dueDate?.slice(0, 10) ?? '')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isEditing = todo !== null
  const submitLabel = isEditing ? 'Save changes' : 'Add todo'
  const busyLabel = isEditing ? 'Saving…' : 'Adding…'

  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // If form is open, focus the title input
    if (isOpen) titleRef.current?.focus({ preventScroll: true })
  }, [isOpen])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!title.trim()) {
      setError('Enter a title')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      // Only send dueDate when one was picked. An empty string is rejected by the server.
      await onSubmit({
        title: title.trim(),
        type,
        ...(dueDate !== '' && { dueDate }),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the todo.')
      setIsSubmitting(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className='flex flex-col lg:flex-row lg:items-end gap-3 mb-6'
    >
      <div className='flex flex-col gap-1.5 lg:flex-1'>
        <label htmlFor='new-title' className='text-xs text-neutral-700'>
          Title
        </label>
        <input
          id='new-title'
          className='input'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder='What needs doing?'
          autoFocus
        />
      </div>

      <div className='flex flex-col gap-1.5'>
        <label htmlFor='new-type' className='text-xs text-neutral-700'>
          Type
        </label>
        <select
          id='new-type'
          className='input capitalize'
          value={type}
          onChange={(e) => setType(e.target.value as TodoType)}
        >
          {TODO_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className='flex flex-col gap-1.5'>
        <label htmlFor='new-due' className='text-xs text-neutral-700'>
          Due
        </label>
        <input
          id='new-due'
          type='date'
          className='input'
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      <div className='flex gap-2'>
        <button
          type='submit'
          disabled={isSubmitting}
          className='h-10 px-4 bg-accent text-ground transition-colors hover:bg-accent-600 disabled:opacity-45 cursor-pointer'
        >
          {isSubmitting ? busyLabel : submitLabel}
        </button>
        <button
          type='button'
          onClick={onCancel}
          className='h-10 px-4 border border-gray-200 cursor-pointer'
        >
          Cancel
        </button>
      </div>

      {error && (
        <p role='alert' className='text-xs text-danger lg:basis-full'>
          {error}
        </p>
      )}
    </form>
  )
}
