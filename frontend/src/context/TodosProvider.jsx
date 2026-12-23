import { useState } from 'react'
import { TodosContext } from './todos.js'
import { mockTodos } from '../data/mockTodos.js'
import * as rules from '../utils/todoRules.js'

function TodosProvider({ children }) {
  const [todos, setTodos] = useState(mockTodos)

  const value = {
    todos,
    addTodo: (date, title) => setTodos((prev) => rules.addTodo(prev, date, title)),
    updateTodo: (id, changes) => setTodos((prev) => rules.updateTodo(prev, id, changes)),
    setChecked: (id, checked) => setTodos((prev) => rules.setChecked(prev, id, checked)),
    deleteTodo: (id) => setTodos((prev) => rules.deleteTodo(prev, id)),
    reorderDay: (date, columns) => setTodos((prev) => rules.reorderDay(prev, date, columns)),
  }

  return <TodosContext value={value}>{children}</TodosContext>
}

export default TodosProvider
