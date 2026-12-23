import { useState } from 'react'
import { useTodos } from '../context/todos.js'

function AddTodoForm({ date }) {
  const { addTodo } = useTodos()
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const trimmed = title.trim()
    if (trimmed === '') {
      setError('할 일을 입력해 주세요')
      return
    }

    addTodo(date, trimmed)
    setTitle('')
    setError('')
  }

  function handleChange(event) {
    setTitle(event.target.value)
    if (error) setError('')
  }

  return (
    <form className="add-form" onSubmit={handleSubmit} noValidate>
      <div className="add-form-row">
        <input
          type="text"
          value={title}
          onChange={handleChange}
          placeholder="새 할 일 입력..."
          maxLength={100}
          aria-label="새 할 일"
        />
        <button type="submit" className="btn-primary">
          추가
        </button>
      </div>
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export default AddTodoForm
