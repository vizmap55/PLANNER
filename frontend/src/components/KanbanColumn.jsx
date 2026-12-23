import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { STATUS_LABELS } from '../data/labels.js'
import KanbanCard from './KanbanCard.jsx'

function KanbanColumn({ status, todos, onOpenDetail }) {
  const { setNodeRef } = useDroppable({ id: status })

  return (
    <section ref={setNodeRef} className={`kanban-column kanban-column-${status}`}>
      <h3 className="kanban-column-title">
        {STATUS_LABELS[status]} <span className="kanban-count">({todos.length})</span>
      </h3>

      <SortableContext items={todos.map((todo) => todo.id)} strategy={verticalListSortingStrategy}>
        <div className="kanban-cards">
          {todos.map((todo) => (
            <KanbanCard key={todo.id} todo={todo} onOpenDetail={onOpenDetail} />
          ))}
        </div>
      </SortableContext>
    </section>
  )
}

export default KanbanColumn
