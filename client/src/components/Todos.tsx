import { useEffect, useMemo, useState } from 'react'
import { getTodos, createTodo, deleteTodo, updateTodo } from '../api/todo'
import type { Todo } from '../types/todo'
import type { NewTodo } from '../api/todo'
import TodoForm from './atoms/TodoForm'
import SearchInput from './search/SearchInput'
import DateLabel from './atoms/DateLabel'
import StatusMenu from './atoms/StatusMenu'
import logo from '../assets/logo_daymark.png'
import UserDetails from './atoms/UserDetails'
import { formatDate } from '../utils/date'
import { PlusIcon, EditIcon, DeleteIcon } from '../assets/icons'

type TodoAction = 'edit' | 'delete'
type LoadStatus = 'loading' | 'ready' | 'error'

function Todos() {
  const [query, setQuery] = useState('')
  const [todos, setTodos] = useState<Todo[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [error, setError] = useState<string>('')
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading')

  useEffect(() => {
    let cancelled = false // ignore the result if the component unmounts first

    getTodos()
      .then((list) => {
        if (cancelled) return
        setTodos(list)
        setLoadStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setLoadStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Re-filters only when the list or the query changes
  const visibleTodos = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const matches = normalizedQuery
      ? todos.filter((todo) =>
          todo.title.toLowerCase().includes(normalizedQuery),
        )
      : todos

    // Copy first, because sort() mutates and `matches` can be the state array itself.
    // ISO date strings compare correctly as text, so no Date parsing is needed.
    return [...matches].sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
    )
  }, [todos, query])

  // Throws on failure, so the form shows the error.
  const handleSubmitTodo = async (values: NewTodo) => {
    if (editingTodo) {
      const updated = await updateTodo(editingTodo._id, values)
      setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))
    } else {
      const created = await createTodo(values)
      setTodos((prev) => [created, ...prev])
    }
    setIsFormOpen(false)
  }

  const handleActionsBtn = async (action: TodoAction, todo: Todo) => {
    if (action === 'edit') {
      openForm(todo)
      return
    }

    try {
      await deleteTodo(todo._id)
      setTodos((prev) => prev.filter((t) => t._id !== todo._id))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not delete the todo.',
      )
    }
  }

  const handleToggleCompleted = async (todo: Todo) => {
    const completed = !todo.completed

    const setCompleted = (value: boolean) =>
      setTodos((prev) =>
        prev.map((t) => (t._id === todo._id ? { ...t, completed: value } : t)),
      )

    setCompleted(completed)

    try {
      await updateTodo(todo._id, { completed })
    } catch (err) {
      setCompleted(todo.completed)
      setError(
        err instanceof Error ? err.message : 'Could not update the todo.',
      )
    }
  }

  // Open form empty to create or filled in edit
  const openForm = (todo: Todo | null = null) => {
    setEditingTodo(todo)
    setFormKey((k) => k + 1)
    setIsFormOpen(true)
  }

  return (
    <main className='flex flex-col lg:flex-row h-screen w-full'>
      <section className='w-full lg:max-w-1/4 flex flex-col gap-2 lg:gap-4 p-8 pb-0 lg:p-12 border-r border-r-gray-200'>
        <div className='mb-4 lg:mb-6'>
          <img className='max-w-full max-h-12' src={logo} alt='Daymark' />
        </div>
        <div className='flex flex-col-reverse lg:flex-col lg:h-full gap-6 lg:gap-2'>
          <SearchInput value={query} onChange={setQuery} />
          <StatusMenu />
          <UserDetails />
        </div>
      </section>

      <section className='w-full lg:max-w-3/4 p-8 lg:p-12' aria-live='polite'>
        <div className='flex flex-row items-center justify-between mb-4 lg:mb-6'>
          <div>
            <DateLabel />
            <h1 className='font-heading text-lg md:text-2xl lg:text-3xl uppercase font-semibold'>
              TODAY
            </h1>
          </div>
          <div>
            <button
              type='button'
              onClick={() => openForm()}
              aria-label='Add todo'
              aria-expanded={isFormOpen}
              className='cursor-pointer'
            >
              <PlusIcon className='w-full h-5 lg:h-6' />
            </button>
          </div>
        </div>

        <div
          inert={!isFormOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
            isFormOpen
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className='min-h-0 overflow-hidden -m-1 p-1'>
            <TodoForm
              key={formKey}
              isOpen={isFormOpen}
              todo={editingTodo}
              onSubmit={handleSubmitTodo}
              onCancel={() => setIsFormOpen(false)}
            />
          </div>
        </div>

        {visibleTodos.length === 0 ? (
          <p className='text-sm text-neutral-700'>
            {query ? `No todos match "${query.trim()}".` : 'No todos yet.'}
          </p>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full text-sm text-left'>
              <caption className='sr-only'>Your todos</caption>
              <thead className='border-b-2 border-gray-200 text-neutral-600'>
                <tr>
                  <th scope='col' className='py-2 px-4 font-medium'>
                    Status
                  </th>
                  <th scope='col' className='py-2 px-4 font-medium'>
                    Title
                  </th>
                  <th scope='col' className='py-2 px-4 font-medium'>
                    Type
                  </th>
                  <th scope='col' className='py-2 px-4 font-medium'>
                    Due
                  </th>
                  <th scope='col' className='py-2 px-4 font-medium'>
                    Created
                  </th>
                  <th scope='col' className='py-2 px-4 font-medium'>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleTodos.map((todo) => (
                  <tr key={todo._id} className='border-b border-gray-100'>
                    <td className='py-3 px-4'>
                      <input
                        onChange={() => handleToggleCompleted(todo)}
                        className='cursor-pointer'
                        type='checkbox'
                        checked={todo.completed}
                      />
                    </td>
                    <td className='py-3 px-4 whitespace-nowrap'>
                      {todo.title}
                    </td>
                    <td className='py-3 px-4 capitalize'>{todo.type}</td>
                    <td className='py-3 px-4 whitespace-nowrap'>
                      {formatDate(todo.dueDate)}
                    </td>
                    <td className='py-3 px-4 whitespace-nowrap'>
                      {formatDate(todo.createdAt)}
                    </td>
                    <td className='py-3 px-4 text-right'>
                      <div className='flex flex-row items-center justify-start gap-2 lg:gap-4'>
                        <button
                          onClick={() => handleActionsBtn('edit', todo)}
                          className='text-green-500 cursor-pointer'
                          type='button'
                        >
                          <EditIcon className='w-full h-4' />
                        </button>
                        <button
                          onClick={() => handleActionsBtn('delete', todo)}
                          className='text-red-500 cursor-pointer'
                          type='button'
                        >
                          <DeleteIcon className='w-full h-4' />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default Todos
