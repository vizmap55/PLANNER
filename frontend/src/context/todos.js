import { createContext, useContext } from 'react'

export const TodosContext = createContext(null)

export function useTodos() {
  const value = useContext(TodosContext)
  if (value === null) {
    throw new Error('useTodos는 TodosProvider 안에서만 쓸 수 있습니다')
  }
  return value
}
