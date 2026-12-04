import { useState } from 'react'

type Status = 'upcoming' | 'all' | 'completed'

const STATUSES: { value: Status; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
]

const BASE = 'w-full text-start py-2 px-3 cursor-pointer'
const ACTIVE = 'bg-accent-200 shadow-[inset_4px_0_0_0] shadow-accent-400'

function StatusMenu() {
  const [activeStatus, setActiveStatus] = useState<Status>('all')

  return (
    <nav
      className='hidden lg:flex flex-col gap-2 mt-6 mb-4 lg:mb-0'
      aria-label='Task status'
    >
      {STATUSES.map(({ value, label }) => {
        const isActive = activeStatus === value

        return (
          <button
            key={value}
            type='button'
            onClick={() => setActiveStatus(value)}
            aria-pressed={isActive}
            className={isActive ? `${BASE} ${ACTIVE}` : BASE}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}

export default StatusMenu
