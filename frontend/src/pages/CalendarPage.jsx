import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { useTodos } from '../context/todos.js'
import {
  WEEKDAYS,
  addMonths,
  getCalendarCells,
  monthOfDate,
  parseMonthString,
  toMonthString,
  todayString,
} from '../utils/dateUtils.js'
import { getTodosByDate } from '../utils/todoUtils.js'
import CalendarCell from '../components/CalendarCell.jsx'
import DayModal from '../components/DayModal.jsx'
import LogoutButton from '../components/LogoutButton.jsx'
import SlowHint from '../components/SlowHint.jsx'
import './CalendarPage.css'

function CalendarPage() {
  const { todos, loading, showRange } = useTodos()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedDate, setSelectedDate] = useState(null)

  const today = todayString()
  const shownMonth = parseMonthString(searchParams.get('month')) ?? parseMonthString(monthOfDate(today))
  const cells = getCalendarCells(shownMonth)
  const monthDates = cells.filter(Boolean)
  const firstDate = monthDates[0]
  const lastDate = monthDates[monthDates.length - 1]

  useEffect(() => {
    showRange(firstDate, lastDate)
  }, [firstDate, lastDate, showRange])

  const notice = location.state?.notice

  function goToMonth(month) {
    setSearchParams({ month: toMonthString(month) })
  }

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-brand">PLANNER</span>
          <LogoutButton />
        </div>
      </header>

      <main className="page calendar-page">
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}

        <div className="calendar-nav">
          <button type="button" onClick={() => goToMonth(addMonths(shownMonth, -1))} aria-label="이전 달">
            ‹
          </button>
          <h1 className="calendar-title">
            {shownMonth.year}년 {shownMonth.month}월
          </h1>
          <button type="button" onClick={() => goToMonth(addMonths(shownMonth, 1))} aria-label="다음 달">
            ›
          </button>
          <button type="button" onClick={() => setSearchParams({})}>
            오늘
          </button>
        </div>

        <p className="loading-text" role="status">
          {loading && (
            <>
              불러오는 중…
              <SlowHint />
            </>
          )}
        </p>

        <div className="calendar-weekdays" aria-hidden="true">
          {WEEKDAYS.map((name, index) => (
            <span
              key={name}
              className={index === 0 ? 'is-sunday' : index === 6 ? 'is-saturday' : ''}
            >
              {name}
            </span>
          ))}
        </div>

        <div className="calendar-grid">
          {cells.map((date, index) =>
            date === null ? (
              <div key={`empty-${index}`} className="calendar-cell is-empty" />
            ) : (
              <CalendarCell
                key={date}
                date={date}
                todos={getTodosByDate(todos, date)}
                isToday={date === today}
                weekday={index % 7}
                onSelect={setSelectedDate}
              />
            ),
          )}
        </div>
      </main>

      {selectedDate && <DayModal date={selectedDate} onClose={() => setSelectedDate(null)} />}
    </>
  )
}

export default CalendarPage
