import datetime as dt
from enum import StrEnum

from sqlmodel import Field, SQLModel


def utc_now() -> dt.datetime:
    return dt.datetime.now(dt.UTC)


class Status(StrEnum):
    todo = "todo"
    in_progress = "in_progress"
    on_hold = "on_hold"
    done = "done"


class Priority(StrEnum):
    high = "high"
    normal = "normal"
    low = "low"


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: int | None = Field(default=None, primary_key=True)
    email: str = Field(max_length=255, unique=True, index=True)
    hashed_password: str
    created_at: dt.datetime = Field(default_factory=utc_now)


class Todo(SQLModel, table=True):
    __tablename__ = "todos"

    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id", index=True)
    date: dt.date = Field(index=True)
    title: str = Field(max_length=100)
    memo: str | None = Field(default=None, max_length=1000)
    start_time: dt.time | None = None
    end_time: dt.time | None = None
    priority: Priority = Priority.normal
    status: Status = Status.todo
    previous_status: Status | None = None
    position: int = 0
    created_at: dt.datetime = Field(default_factory=utc_now)
    updated_at: dt.datetime = Field(
        default_factory=utc_now, sa_column_kwargs={"onupdate": utc_now}
    )
