import { formatKoreanDate } from '../utils/dateUtils.js'

const PREVIEW_COUNT = 2

function CalendarCell({ date, todos, isToday, weekday, onSelect }) {
  const day = Number(date.slice(8))
  const preview = todos.slice(0, PREVIEW_COUNT)
  const moreCount = todos.length - preview.length

  let dateClass = 'calendar-date'
  if (weekday === 0) dateClass += ' is-sunday'
  if (weekday === 6) dateClass += ' is-saturday'

  const label = `${formatKoreanDate(date)}${isToday ? ', 오늘' : ''}, 할 일 ${todos.length}개`

  return (
    <button type="button" className="calendar-cell" onClick={() => onSelect(date)} aria-label={label}>
      <span className={dateClass}>
        <span className={isToday ? 'highlight' : ''}>{day}</span>
      </span>

      {preview.map((todo) => (
        <span key={todo.id} className={todo.status === 'done' ? 'calendar-preview is-done' : 'calendar-preview'}>
          {todo.title}
        </span>
      ))}

      {moreCount > 0 && <span className="calendar-more">+{moreCount}개 더</span>}
    </button>
  )
}

export default CalendarCell
