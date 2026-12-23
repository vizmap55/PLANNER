import datetime as dt
import re
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, field_serializer, field_validator
from pydantic_core import PydanticCustomError

from app.models import Priority, Status


def check_title(value: str) -> str:
    title = value.strip()
    if title == "":
        raise PydanticCustomError("title_empty", "할 일을 입력해 주세요")
    if len(title) > 100:
        raise PydanticCustomError("title_too_long", "할 일은 100자까지 쓸 수 있습니다")
    return title


def check_memo(value: str | None) -> str | None:
    if value is None or value.strip() == "":
        return None
    if len(value) > 1000:
        raise PydanticCustomError("memo_too_long", "메모는 1,000자까지 쓸 수 있습니다")
    return value


def drop_seconds(value: dt.time | None) -> dt.time | None:
    if value is None:
        return None
    return value.replace(second=0, microsecond=0, tzinfo=None)


Title = Annotated[str, AfterValidator(check_title)]
Memo = Annotated[str | None, AfterValidator(check_memo)]
Time = Annotated[dt.time | None, AfterValidator(drop_seconds)]


class TodoCreate(BaseModel):
    date: dt.date
    title: Title


class TodoUpdate(BaseModel):
    title: Title | None = None
    memo: Memo = None
    start_time: Time = None
    end_time: Time = None
    priority: Priority | None = None
    status: Status | None = None

    @field_validator("title", "priority", "status", mode="before")
    @classmethod
    def reject_null(cls, value):
        if value is None:
            raise PydanticCustomError("not_null", "비워 둘 수 없는 값입니다")
        return value


class TodoCheck(BaseModel):
    checked: bool


class OrderColumns(BaseModel):
    todo: list[int] = []
    in_progress: list[int] = []
    on_hold: list[int] = []
    done: list[int] = []


class TodoOrder(BaseModel):
    date: dt.date
    columns: OrderColumns


class TodoRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: dt.date
    title: str
    memo: str | None
    start_time: dt.time | None
    end_time: dt.time | None
    priority: Priority
    status: Status
    previous_status: Status | None
    position: int
    created_at: dt.datetime
    updated_at: dt.datetime

    @field_serializer("start_time", "end_time")
    def format_time(self, value: dt.time | None) -> str | None:
        if value is None:
            return None
        return value.strftime("%H:%M")


def check_email(value: str) -> str:
    email = value.strip().lower()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        raise PydanticCustomError("email_invalid", "올바른 이메일 형식이 아닙니다")
    if len(email) > 255:
        raise PydanticCustomError("email_too_long", "이메일은 255자까지 쓸 수 있습니다")
    return email


def check_password(value: str) -> str:
    if len(value) < 8:
        raise PydanticCustomError("password_too_short", "비밀번호는 8자 이상이어야 합니다")
    if len(value) > 128:
        raise PydanticCustomError("password_too_long", "비밀번호는 128자까지 쓸 수 있습니다")
    return value


Email = Annotated[str, AfterValidator(check_email)]
Password = Annotated[str, AfterValidator(check_password)]


class SignupRequest(BaseModel):
    email: Email
    password: Password


class LoginRequest(BaseModel):
    email: str
    password: str


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
