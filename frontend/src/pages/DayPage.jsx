import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useTodos } from '../context/todos.js'
import { addDays, formatKoreanDate, monthOfDate, parseDateString } from '../utils/dateUtils.js'
import { getTodosByDate } from '../utils/todoUtils.js'
import AddTodoForm from '../components/AddTodoForm.jsx'
import TodoListItem from '../components/TodoListItem.jsx'
import KanbanBoard from '../components/KanbanBoard.jsx'
import TodoDetailModal from '../components/TodoDetailModal.jsx'
import LogoutButton from '../components/LogoutButton.jsx'
import './DayPage.css'

function DayPage() {
  const { date } = useParams()
  const { todos, loading, showRange } = useTodos()
  const [detailId, setDetailId] = useState(null)
  const isValidDate = parseDateString(date) !== null

  useEffect(() => {
    if (isValidDate) showRange(date, date)
  }, [date, isValidDate, showRange])

  if (!isValidDate) {
    return <Navigate to="/" replace state={{ notice: '잘못된 날짜입니다' }} />
  }

  const todosOfDay = getTodosByDate(todos, date)
  const detailTodo = todos.find((todo) => todo.id === detailId)

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner day-header">
          <Link to={`/?month=${monthOfDate(date)}`}>← 달력으로</Link>

          <nav className="day-nav" aria-label="날짜 이동">
            <Link to={`/day/${addDays(date, -1)}`} className="link-button" aria-label="이전 날">
              ‹
            </Link>
            <h1 className="day-title">{formatKoreanDate(date)}</h1>
            <Link to={`/day/${addDays(date, 1)}`} className="link-button" aria-label="다음 날">
              ›
            </Link>
          </nav>

          <LogoutButton />
        </div>
      </header>

      <main className="page day-page">
        <AddTodoForm key={date} date={date} />

        <section className="card">
          <h2>할 일 목록 (전체 {todosOfDay.length}개)</h2>
          {todosOfDay.length === 0 ? (
            <p className="empty-text">{loading ? '불러오는 중…' : '아직 할 일이 없어요'}</p>
          ) : (
            <ul className="todo-list">
              {todosOfDay.map((todo) => (
                <TodoListItem key={todo.id} todo={todo} variant="full" />
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2>칸반보드</h2>
          <KanbanBoard date={date} todos={todosOfDay} onOpenDetail={setDetailId} />
        </section>
      </main>

      {detailTodo && (
        <TodoDetailModal key={detailTodo.id} todo={detailTodo} onClose={() => setDetailId(null)} />
      )}
    </>
  )
}

export default DayPage
