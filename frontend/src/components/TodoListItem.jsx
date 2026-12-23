import { useState } from 'react'
import { useTodos } from '../context/todos.js'
import { PRIORITY_LABELS, STATUS_LABELS } from '../data/labels.js'
import { formatTime } from '../utils/todoUtils.js'
import './TodoList.css'

function TodoListItem({ todo, variant = 'full' }) {
  const { setChecked, updateTodo, deleteTodo } = useTodos()

  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)
  const [error, setError] = useState('')

  const isDone = todo.status === 'done'
  const isFull = variant === 'full'

  const timeText = isFull ? formatTime(todo) : (todo.start_time ?? '')
  const showStatus = isFull || todo.status === 'in_progress' || todo.status === 'on_hold'

  function startEdit() {
    setDraft(todo.title)
    setError('')
    setIsEditing(true)
  }

  function cancelEdit() {
    setIsEditing(false)
    setError('')
  }

  function saveEdit() {
    const trimmed = draft.trim()
    if (trimmed === '') {
      setError('할 일을 입력해 주세요')
      return
    }
    updateTodo(todo.id, { title: trimmed })
    setIsEditing(false)
  }

  function handleEditKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      saveEdit()
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEdit()
    }
  }

  function handleDelete() {
    if (window.confirm(`'${todo.title}'을(를) 정말 삭제할까요?`)) {
      deleteTodo(todo.id)
    }
  }

  return (
    <li className={`todo-item todo-item-${variant}`}>
      <input
        type="checkbox"
        checked={isDone}
        onChange={(event) => setChecked(todo.id, event.target.checked)}
        aria-label={`${todo.title} 완료`}
      />

      <span className="todo-item-time tabular">{timeText}</span>

      {isEditing ? (
        <input
          className="todo-item-edit"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleEditKeyDown}
          maxLength={100}
          aria-label="할 일 제목 고치기"
          autoFocus
        />
      ) : (
        <span className={isDone ? 'todo-item-title is-done' : 'todo-item-title'}>{todo.title}</span>
      )}

      {isFull && (
        <span className={`todo-item-priority priority-${todo.priority}`}>
          {todo.priority === 'normal' ? '' : PRIORITY_LABELS[todo.priority]}
        </span>
      )}

      <span className="todo-item-status text-soft">{showStatus ? STATUS_LABELS[todo.status] : ''}</span>

      <span className="todo-item-actions">
        {isEditing ? (
          <>
            <button type="button" className="btn-small btn-primary" onClick={saveEdit}>
              저장
            </button>
            <button type="button" className="btn-small" onClick={cancelEdit}>
              취소
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn-small" onClick={startEdit}>
              수정
            </button>
            <button type="button" className="btn-small btn-danger" onClick={handleDelete}>
              삭제
            </button>
          </>
        )}
      </span>

      {error && (
        <p className="error-text todo-item-error" role="alert">
          {error}
        </p>
      )}
    </li>
  )
}

export default TodoListItem
