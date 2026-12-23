import { Link } from 'react-router'
import { useTodos } from '../context/todos.js'
import { formatKoreanDate } from '../utils/dateUtils.js'
import { getTodosByDate } from '../utils/todoUtils.js'
import Modal from './Modal.jsx'
import AddTodoForm from './AddTodoForm.jsx'
import TodoListItem from './TodoListItem.jsx'

function DayModal({ date, onClose }) {
  const { todos, loading } = useTodos()
  const todosOfDay = getTodosByDate(todos, date)

  return (
    <Modal title={formatKoreanDate(date)} onClose={onClose}>
      <AddTodoForm date={date} />

      {todosOfDay.length === 0 ? (
        <p className="empty-text">{loading ? '불러오는 중…' : '이 날은 할 일이 없어요'}</p>
      ) : (
        <ul className="todo-list">
          {todosOfDay.map((todo) => (
            <TodoListItem key={todo.id} todo={todo} variant="compact" />
          ))}
        </ul>
      )}

      <p className="modal-footer">
        <Link to={`/day/${date}`} className="link-button">
          세부 내용 보기 →
        </Link>
      </p>
    </Modal>
  )
}

export default DayModal
