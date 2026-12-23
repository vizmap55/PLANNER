export function sortTodos(todos) {
  return [...todos].sort((a, b) => {
    if (a.start_time && !b.start_time) return -1
    if (!a.start_time && b.start_time) return 1

    if (a.start_time && b.start_time && a.start_time !== b.start_time) {
      return a.start_time.localeCompare(b.start_time)
    }

    return a.created_at.localeCompare(b.created_at)
  })
}

export function getTodosByDate(todos, date) {
  const todosOfDay = todos.filter((todo) => todo.date === date)
  return sortTodos(todosOfDay)
}

export function formatTime(todo) {
  if (!todo.start_time) return ''
  if (!todo.end_time) return todo.start_time
  return `${todo.start_time}~${todo.end_time}`
}
