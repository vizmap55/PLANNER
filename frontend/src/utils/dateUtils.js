export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

function pad(number) {
  return String(number).padStart(2, '0')
}

export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayString() {
  return toDateString(new Date())
}

export function nowString() {
  const now = new Date()
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  return `${toDateString(now)}T${time}`
}

export function parseDateString(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null

  const [year, month, day] = text.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  if (toDateString(date) !== text) return null
  return date
}

export function formatKoreanDate(text) {
  const date = parseDateString(text)
  const weekday = WEEKDAYS[date.getDay()]
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${weekday})`
}

export function addDays(text, days) {
  const date = parseDateString(text)
  date.setDate(date.getDate() + days)
  return toDateString(date)
}

export function parseMonthString(text) {
  if (!text || !/^\d{4}-\d{2}$/.test(text)) return null

  const [year, month] = text.split('-').map(Number)
  if (month < 1 || month > 12) return null
  return { year, month }
}

export function toMonthString({ year, month }) {
  return `${year}-${pad(month)}`
}

export function monthOfDate(text) {
  return text.slice(0, 7)
}

export function addMonths({ year, month }, count) {
  const date = new Date(year, month - 1 + count, 1)
  return { year: date.getFullYear(), month: date.getMonth() + 1 }
}

export function getCalendarCells({ year, month }) {
  const firstWeekday = new Date(year, month - 1, 1).getDay()
  const lastDay = new Date(year, month, 0).getDate()

  const cells = []
  for (let i = 0; i < firstWeekday; i++) {
    cells.push(null)
  }
  for (let day = 1; day <= lastDay; day++) {
    cells.push(`${year}-${pad(month)}-${pad(day)}`)
  }
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }
  return cells
}
