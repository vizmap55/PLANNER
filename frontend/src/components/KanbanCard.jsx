import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { PRIORITY_LABELS } from '../data/labels.js'
import { formatTime } from '../utils/todoUtils.js'

export function KanbanCardContent({ todo }) {
  const time = formatTime(todo)
  const showPriority = todo.priority !== 'normal'

  return (
    <>
      <span className={todo.status === 'done' ? 'kanban-card-title is-done' : 'kanban-card-title'}>
        {todo.title}
      </span>
      {(time || showPriority) && (
        <span className="kanban-card-meta">
          {time && <span className="tabular">{time}</span>}
          {showPriority && (
            <span className={`priority-${todo.priority}`}>{PRIORITY_LABELS[todo.priority]}</span>
          )}
        </span>
      )}
    </>
  )
}

function KanbanCard({ todo, onOpenDetail }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: todo.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  function handleKeyDown(event) {
    listeners?.onKeyDown?.(event)
    if (event.key === 'Enter') {
      event.preventDefault()
      onOpenDetail(todo.id)
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? 'kanban-card is-placeholder' : 'kanban-card'}
      {...attributes}
      {...listeners}
      onKeyDown={handleKeyDown}
      onClick={() => onOpenDetail(todo.id)}
    >
      <KanbanCardContent todo={todo} />
    </div>
  )
}

export default KanbanCard
