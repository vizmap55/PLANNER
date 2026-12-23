import datetime as dt
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from sqlmodel import col, select

from app.database import SessionDep
from app.deps import CurrentUserDep
from app.models import Status, Todo, User
from app.schemas import TodoCheck, TodoCreate, TodoOrder, TodoRead, TodoUpdate
from app.todo_rules import (
    change_status,
    column_size,
    compact_column,
    reorder_day,
    set_checked,
    time_range_error,
)

router = APIRouter(prefix="/api/todos", tags=["todos"])


def get_own_todo(session: SessionDep, user: User, todo_id: int) -> Todo:
    todo = session.get(Todo, todo_id)
    if todo is None or todo.user_id != user.id:
        raise HTTPException(status_code=404, detail="할 일을 찾을 수 없습니다")
    return todo


def todos_between(session: SessionDep, user: User, date_from: dt.date, date_to: dt.date):
    statement = (
        select(Todo)
        .where(Todo.user_id == user.id, Todo.date >= date_from, Todo.date <= date_to)
        .order_by(
            col(Todo.date),
            col(Todo.start_time).asc().nulls_last(),
            col(Todo.created_at),
            col(Todo.id),
        )
    )
    return session.exec(statement).all()


@router.get("", response_model=list[TodoRead])
def list_todos(
    session: SessionDep,
    user: CurrentUserDep,
    date_from: Annotated[dt.date, Query(alias="from")],
    date_to: Annotated[dt.date, Query(alias="to")],
):
    if date_from > date_to:
        raise HTTPException(status_code=400, detail="기간이 올바르지 않습니다")
    return todos_between(session, user, date_from, date_to)


@router.post("", response_model=TodoRead, status_code=201)
def create_todo(data: TodoCreate, session: SessionDep, user: CurrentUserDep):
    todo = Todo(
        user_id=user.id,
        date=data.date,
        title=data.title,
        position=column_size(session, user.id, data.date, Status.todo),
    )
    session.add(todo)
    session.commit()
    session.refresh(todo)
    return todo


@router.put("/order", response_model=list[TodoRead])
def save_order(data: TodoOrder, session: SessionDep, user: CurrentUserDep):
    columns = {Status(name): ids for name, ids in data.columns.model_dump().items()}
    if not reorder_day(session, user.id, data.date, columns):
        raise HTTPException(status_code=400, detail="옮기지 못했어요. 다시 시도해 주세요")
    session.commit()
    return todos_between(session, user, data.date, data.date)


@router.patch("/{todo_id}", response_model=TodoRead)
def update_todo(todo_id: int, data: TodoUpdate, session: SessionDep, user: CurrentUserDep):
    todo = get_own_todo(session, user, todo_id)
    changes = data.model_dump(exclude_unset=True)
    new_status = changes.pop("status", None)

    start = changes.get("start_time", todo.start_time)
    end = changes.get("end_time", todo.end_time)
    error = time_range_error(start, end)
    if error:
        raise HTTPException(status_code=422, detail=error)

    if new_status is not None:
        change_status(session, todo, new_status)
    todo.sqlmodel_update(changes)
    session.add(todo)
    session.commit()
    session.refresh(todo)
    return todo


@router.patch("/{todo_id}/check", response_model=TodoRead)
def check_todo(todo_id: int, data: TodoCheck, session: SessionDep, user: CurrentUserDep):
    todo = get_own_todo(session, user, todo_id)
    set_checked(session, todo, data.checked)
    session.commit()
    session.refresh(todo)
    return todo


@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: int, session: SessionDep, user: CurrentUserDep):
    todo = get_own_todo(session, user, todo_id)
    date, status = todo.date, todo.status
    session.delete(todo)
    compact_column(session, user.id, date, status)
    session.commit()
