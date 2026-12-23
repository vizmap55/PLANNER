import { useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useTodos } from '../context/todos.js'
import { STATUS_LABELS, STATUS_ORDER } from '../data/labels.js'
import KanbanColumn from './KanbanColumn.jsx'
import { KanbanCardContent } from './KanbanCard.jsx'
import './Kanban.css'

function buildColumns(todos) {
  const columns = {}
  for (const status of STATUS_ORDER) {
    columns[status] = todos
      .filter((todo) => todo.status === status)
      .sort((a, b) => a.position - b.position)
      .map((todo) => todo.id)
  }
  return columns
}

function detectCollision(args) {
  if (args.pointerCoordinates) return pointerWithin(args)
  return closestCorners(args)
}

function findColumn(columns, id) {
  if (STATUS_ORDER.includes(id)) return id
  return STATUS_ORDER.find((status) => columns[status].includes(id))
}

function KanbanBoard({ date, todos, onOpenDetail }) {
  const { reorderDay } = useTodos()
  const [dragColumns, setDragColumns] = useState(null)
  const [activeId, setActiveId] = useState(null)
  const [lockedHeight, setLockedHeight] = useState(null)
  const boardRef = useRef(null)

  const columns = dragColumns ?? buildColumns(todos)
  const todoById = Object.fromEntries(todos.map((todo) => [todo.id, todo]))

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  )

  function handleDragStart({ active }) {
    setActiveId(active.id)
    setLockedHeight(boardRef.current?.offsetHeight ?? null)
    setDragColumns(buildColumns(todos))
  }

  function handleDragOver({ active, over }) {
    if (!over) return

    setDragColumns((prev) => {
      if (!prev) return prev
      const from = findColumn(prev, active.id)
      const to = findColumn(prev, over.id)
      if (!from || !to || from === to) return prev

      const toItems = [...prev[to]]
      const overIndex = toItems.indexOf(over.id)
      let insertAt = toItems.length
      if (overIndex >= 0) {
        const draggedTop = active.rect.current.translated?.top ?? 0
        const isBelow = draggedTop > over.rect.top + over.rect.height / 2
        insertAt = isBelow ? overIndex + 1 : overIndex
      }
      toItems.splice(insertAt, 0, active.id)

      return {
        ...prev,
        [from]: prev[from].filter((id) => id !== active.id),
        [to]: toItems,
      }
    })
  }

  function handleDragEnd({ active, over }) {
    const current = dragColumns
    setActiveId(null)
    setDragColumns(null)
    setLockedHeight(null)

    if (!over || !current) return

    let finalColumns = current
    const column = findColumn(current, active.id)
    if (column && column === findColumn(current, over.id)) {
      const items = current[column]
      const oldIndex = items.indexOf(active.id)
      const newIndex = STATUS_ORDER.includes(over.id) ? items.length - 1 : items.indexOf(over.id)
      if (oldIndex !== newIndex) {
        finalColumns = { ...current, [column]: arrayMove(items, oldIndex, newIndex) }
      }
    }
    reorderDay(date, finalColumns)
  }

  function handleDragCancel() {
    setActiveId(null)
    setDragColumns(null)
    setLockedHeight(null)
  }

  const titleOf = (id) => todoById[id]?.title ?? ''
  const placeOf = (id) =>
    STATUS_ORDER.includes(id) ? `${STATUS_LABELS[id]} 칸` : `${titleOf(id)} 카드`
  const accessibility = {
    screenReaderInstructions: {
      draggable:
        'Space를 누르면 카드를 듭니다. 방향키로 옮기고 Space로 놓습니다. Esc는 취소, Enter는 상세 창 열기입니다.',
    },
    announcements: {
      onDragStart: ({ active }) => `${titleOf(active.id)} 카드를 들었습니다.`,
      onDragOver: ({ active, over }) =>
        over ? `${titleOf(active.id)} 카드가 ${placeOf(over.id)} 위에 있습니다.` : '',
      onDragEnd: ({ active, over }) =>
        over
          ? `${titleOf(active.id)} 카드를 놓았습니다.`
          : `${titleOf(active.id)} 카드를 원래 자리로 돌려놓았습니다.`,
      onDragCancel: ({ active }) => `${titleOf(active.id)} 카드 옮기기를 취소했습니다.`,
    },
  }

  const activeTodo = activeId === null ? null : todoById[activeId]

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectCollision}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      accessibility={accessibility}
    >
      <div
        ref={boardRef}
        className="kanban"
        style={lockedHeight ? { minHeight: lockedHeight } : undefined}
      >
        {STATUS_ORDER.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            todos={columns[status].map((id) => todoById[id]).filter(Boolean)}
            onOpenDetail={onOpenDetail}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTodo ? (
          <div className="kanban-card is-overlay">
            <KanbanCardContent todo={activeTodo} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default KanbanBoard
