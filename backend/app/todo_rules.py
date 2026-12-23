import datetime as dt

from sqlmodel import Session, col, func, select

from app.models import Status, Todo


def next_previous_status(todo: Todo, new_status: Status) -> Status | None:
    if new_status == Status.done:
        if todo.status == Status.done:
            return todo.previous_status
        return todo.status
    return None


def column_size(session: Session, user_id: int, date: dt.date, status: Status) -> int:
    statement = (
        select(func.count())
        .select_from(Todo)
        .where(Todo.user_id == user_id, Todo.date == date, Todo.status == status)
    )
    return session.exec(statement).one()


def compact_column(session: Session, user_id: int, date: dt.date, status: Status):
    statement = (
        select(Todo)
        .where(Todo.user_id == user_id, Todo.date == date, Todo.status == status)
        .order_by(col(Todo.position), col(Todo.id))
    )
    for index, todo in enumerate(session.exec(statement).all()):
        if todo.position != index:
            todo.position = index
            session.add(todo)


def change_status(session: Session, todo: Todo, new_status: Status):
    if todo.status == new_status:
        return
    old_status = todo.status
    todo.previous_status = next_previous_status(todo, new_status)
    todo.position = column_size(session, todo.user_id, todo.date, new_status)
    todo.status = new_status
    session.add(todo)
    compact_column(session, todo.user_id, todo.date, old_status)


def set_checked(session: Session, todo: Todo, checked: bool):
    if checked:
        change_status(session, todo, Status.done)
    elif todo.status == Status.done:
        change_status(session, todo, todo.previous_status or Status.todo)


def reorder_day(
    session: Session, user_id: int, date: dt.date, columns: dict[Status, list[int]]
) -> bool:
    statement = select(Todo).where(Todo.user_id == user_id, Todo.date == date)
    todos = session.exec(statement).all()

    sent_ids = [todo_id for ids in columns.values() for todo_id in ids]
    if len(sent_ids) != len(set(sent_ids)):
        return False
    if set(sent_ids) != {todo.id for todo in todos}:
        return False

    places = {}
    for status, ids in columns.items():
        for position, todo_id in enumerate(ids):
            places[todo_id] = (status, position)

    for todo in todos:
        status, position = places[todo.id]
        if todo.status == status and todo.position == position:
            continue
        todo.previous_status = next_previous_status(todo, status)
        todo.status = status
        todo.position = position
        session.add(todo)
    return True


def time_range_error(start: dt.time | None, end: dt.time | None) -> str | None:
    if end is not None and start is None:
        return "시작 시각을 먼저 입력해 주세요"
    if start is not None and end is not None and end <= start:
        return "끝 시각은 시작 시각보다 늦어야 합니다"
    return None
