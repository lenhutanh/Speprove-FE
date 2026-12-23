import type { PathTask } from '@/features/learning-path/learning-path.type'
import { cn } from 'cn'
import { Check } from 'lucide-react'

interface SessionStepsProps {
  tasks: PathTask[]
  currentId: string
}

/** The tasks of a session as a row of steps. */
export default function SessionSteps({ tasks, currentId }: SessionStepsProps) {
  return (
    <ol aria-label='Các việc của buổi học' className='flex items-center'>
      {tasks.map(({ id, done }, index) => {
        const isCurrent = id === currentId
        return (
          <li
            key={id}
            aria-current={isCurrent ? 'step' : undefined}
            className='flex items-center'
          >
            {index > 0 && (
              <span
                aria-hidden
                className={cn(
                  'h-1 w-3 sm:w-9',
                  tasks[index - 1].done ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
            <span
              className={cn(
                'grid size-7 place-items-center rounded-full text-sm font-bold',
                done
                  ? 'bg-primary text-primary-foreground'
                  : isCurrent
                    ? 'bg-card text-primary-ink border-primary border-3'
                    : 'bg-muted text-muted-foreground',
                done && isCurrent && 'ring-primary/30 ring-4',
              )}
            >
              {done ? (
                <Check
                  className='size-4'
                  strokeWidth={3}
                  aria-label={`Việc ${index + 1}, đã xong`}
                />
              ) : (
                index + 1
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
