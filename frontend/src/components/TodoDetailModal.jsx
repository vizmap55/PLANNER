import { useState } from 'react'
import { useTodos } from '../context/todos.js'
import { PRIORITY_LABELS, PRIORITY_ORDER, STATUS_LABELS, STATUS_ORDER } from '../data/labels.js'
import Modal from './Modal.jsx'
import './TodoDetailModal.css'

function TodoDetailModal({ todo, onClose }) {
  const { updateTodo, deleteTodo } = useTodos()

  const [title, setTitle] = useState(todo.title)
  const [startTime, setStartTime] = useState(todo.start_time ?? '')
  const [endTime, setEndTime] = useState(todo.end_time ?? '')
  const [priority, setPriority] = useState(todo.priority)
  const [status, setStatus] = useState(todo.status)
  const [memo, setMemo] = useState(todo.memo ?? '')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedTitle = title.trim()
    if (trimmedTitle === '') {
      setError('할 일을 입력해 주세요')
      return
    }
    if (endTime && !startTime) {
      setError('시작 시각을 먼저 입력해 주세요')
      return
    }
    if (startTime && endTime && endTime <= startTime) {
      setError('끝 시각은 시작 시각보다 늦어야 합니다')
      return
    }

    updateTodo(todo.id, {
      title: trimmedTitle,
      start_time: startTime || null,
      end_time: endTime || null,
      priority,
      status,
      memo: memo.trim() === '' ? null : memo,
    })
    onClose()
  }

  function handleDelete() {
    if (window.confirm(`'${todo.title}'을(를) 정말 삭제할까요?`)) {
      deleteTodo(todo.id)
      onClose()
    }
  }

  return (
    <Modal title="할 일 상세" onClose={onClose} closeOnBackdrop={false}>
      <form className="detail-form" onSubmit={handleSubmit} noValidate>
        <div className="detail-field">
          <label htmlFor="detail-title">제목</label>
          <input
            id="detail-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={100}
          />
        </div>

        <fieldset className="detail-field">
          <legend>시간</legend>
          <div className="detail-time">
            <input
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              aria-label="시작 시각"
            />
            <span aria-hidden="true">~</span>
            <input
              type="time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              aria-label="끝 시각"
            />
            <span className="detail-hint">비워도 됨</span>
          </div>
        </fieldset>

        <fieldset className="detail-field">
          <legend>우선순위</legend>
          <div className="detail-options">
            {PRIORITY_ORDER.map((value) => (
              <label key={value} className="detail-option">
                <input
                  type="radio"
                  name="priority"
                  value={value}
                  checked={priority === value}
                  onChange={() => setPriority(value)}
                />
                <span className={`priority-${value}`}>{PRIORITY_LABELS[value]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="detail-field">
          <label htmlFor="detail-status">상태</label>
          <select id="detail-status" value={status} onChange={(event) => setStatus(event.target.value)}>
            {STATUS_ORDER.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>

        <div className="detail-field">
          <label htmlFor="detail-memo">메모</label>
          <textarea
            id="detail-memo"
            rows={4}
            value={memo}
            onChange={(event) => setMemo(event.target.value)}
            maxLength={1000}
          />
          <span className="detail-hint detail-counter">{memo.length} / 1000</span>
        </div>

        {error && (
          <p className="error-box" role="alert">
            {error}
          </p>
        )}

        <div className="detail-actions">
          <button type="button" className="btn-danger" onClick={handleDelete}>
            삭제
          </button>
          <div className="detail-actions-right">
            <button type="button" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn-primary">
              저장
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default TodoDetailModal
