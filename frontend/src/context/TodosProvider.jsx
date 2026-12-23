import { useCallback, useRef, useState } from 'react'
import { TodosContext } from './todos.js'
import { useAuth } from './auth.js'
import * as rules from '../utils/todoRules.js'

function replaceRange(todos, from, to, fresh) {
  const outside = todos.filter((todo) => todo.date < from || todo.date > to)
  return [...outside, ...fresh]
}

function TodosProvider({ children }) {
  const { request } = useAuth()
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const queueRef = useRef(Promise.resolve())
  const pendingRef = useRef(0)
  const staleRef = useRef(false)
  const viewRef = useRef(null)

  const enqueue = useCallback((task) => {
    queueRef.current = queueRef.current.then(task).catch(() => {})
  }, [])

  const loadView = useCallback(() => {
    const view = viewRef.current
    if (!view) return

    enqueue(async () => {
      try {
        const fresh = await request(`/api/todos?from=${view.from}&to=${view.to}`)
        if (pendingRef.current > 0) {
          staleRef.current = true
          return
        }
        setTodos((prev) => replaceRange(prev, view.from, view.to, fresh))
      } catch (loadError) {
        setError(loadError.message)
      }
      if (viewRef.current === view) setLoading(false)
    })
  }, [enqueue, request])

  const showRange = useCallback(
    (from, to) => {
      viewRef.current = { from, to }
      setLoading(true)
      loadView()
    },
    [loadView],
  )

  const send = useCallback(
    (task) => {
      pendingRef.current += 1
      enqueue(async () => {
        try {
          await task()
        } catch (sendError) {
          setError(sendError.message)
          staleRef.current = true
        } finally {
          pendingRef.current -= 1
          if (pendingRef.current === 0 && staleRef.current) {
            staleRef.current = false
            loadView()
          }
        }
      })
    },
    [enqueue, loadView],
  )

  function addTodo(date, title) {
    send(async () => {
      const created = await request('/api/todos', { method: 'POST', body: { date, title } })
      setTodos((prev) => [...prev, created])
    })
  }

  function updateTodo(id, changes) {
    setTodos((prev) => rules.updateTodo(prev, id, changes))
    send(() => request(`/api/todos/${id}`, { method: 'PATCH', body: changes }))
  }

  function setChecked(id, checked) {
    setTodos((prev) => rules.setChecked(prev, id, checked))
    send(() => request(`/api/todos/${id}/check`, { method: 'PATCH', body: { checked } }))
  }

  function deleteTodo(id) {
    setTodos((prev) => rules.deleteTodo(prev, id))
    send(() => request(`/api/todos/${id}`, { method: 'DELETE' }))
  }

  function reorderDay(date, columns) {
    setTodos((prev) => rules.reorderDay(prev, date, columns))
    send(() => request('/api/todos/order', { method: 'PUT', body: { date, columns } }))
  }

  const value = {
    todos,
    loading,
    error,
    clearError: () => setError(''),
    showRange,
    addTodo,
    updateTodo,
    setChecked,
    deleteTodo,
    reorderDay,
  }

  return <TodosContext value={value}>{children}</TodosContext>
}

export default TodosProvider
