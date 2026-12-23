import { STATUS_ORDER } from '../data/labels.js'
import { nowString } from './dateUtils.js'

function nextPreviousStatus(todo, newStatus) {
  if (newStatus === 'done') {
    return todo.status === 'done' ? todo.previous_status : todo.status
  }
  return null
}

function columnSize(todos, date, status) {
  return todos.filter((todo) => todo.date === date && todo.status === status).length
}

function compactColumn(todos, date, status) {
  const orderedIds = todos
    .filter((todo) => todo.date === date && todo.status === status)
    .sort((a, b) => a.position - b.position)
    .map((todo) => todo.id)

  return todos.map((todo) =>
    todo.date === date && todo.status === status
      ? { ...todo, position: orderedIds.indexOf(todo.id) }
      : todo,
  )
}

export function addTodo(todos, date, title) {
  const maxId = todos.reduce((max, todo) => Math.max(max, todo.id), 0)
  const now = nowString()

  const newTodo = {
    id: maxId + 1,
    date,
    title,
    memo: null,
    start_time: null,
    end_time: null,
    priority: 'normal',
    status: 'todo',
    previous_status: null,
    position: columnSize(todos, date, 'todo'),
    created_at: now,
    updated_at: now,
  }
  return [...todos, newTodo]
}

function changeStatus(todos, id, newStatus) {
  const target = todos.find((todo) => todo.id === id)
  if (!target || target.status === newStatus) return todos

  const moved = todos.map((todo) =>
    todo.id === id
      ? {
          ...todo,
          status: newStatus,
          previous_status: nextPreviousStatus(todo, newStatus),
          position: columnSize(todos, todo.date, newStatus),
          updated_at: nowString(),
        }
      : todo,
  )
  return compactColumn(moved, target.date, target.status)
}

export function setChecked(todos, id, checked) {
  const target = todos.find((todo) => todo.id === id)
  if (!target) return todos

  if (checked) return changeStatus(todos, id, 'done')
  if (target.status !== 'done') return todos
  return changeStatus(todos, id, target.previous_status ?? 'todo')
}

export function updateTodo(todos, id, changes) {
  const { status, ...fields } = changes
  const afterStatus = status ? changeStatus(todos, id, status) : todos

  return afterStatus.map((todo) =>
    todo.id === id ? { ...todo, ...fields, updated_at: nowString() } : todo,
  )
}

export function deleteTodo(todos, id) {
  const target = todos.find((todo) => todo.id === id)
  if (!target) return todos

  const remaining = todos.filter((todo) => todo.id !== id)
  return compactColumn(remaining, target.date, target.status)
}

export function reorderDay(todos, date, columns) {
  const placeById = {}
  for (const status of STATUS_ORDER) {
    columns[status].forEach((id, index) => {
      placeById[id] = { status, position: index }
    })
  }

  return todos.map((todo) => {
    const place = placeById[todo.id]
    if (todo.date !== date || !place) return todo
    if (todo.status === place.status && todo.position === place.position) return todo

    return {
      ...todo,
      status: place.status,
      position: place.position,
      previous_status: nextPreviousStatus(todo, place.status),
      updated_at: nowString(),
    }
  })
}
