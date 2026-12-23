import datetime as dt

from sqlmodel import Session, func, select

from app import models
from app.config import settings
from app.database import create_db_and_tables, engine
from app.models import Priority, Status, Todo, User
from app.security import hash_password

SAMPLE_EMAIL = "a@test.com"
SAMPLE_PASSWORD = "password123"

SAMPLE_TODOS = [
    ("2026-12-01", "병원 예약", None, "10:00", None, "normal", "done", "todo", 0, "2026-11-28T09:00:00+09:00"),
    ("2026-12-01", "택배 반품", "편의점 택배로 보내기", None, None, "low", "done", "todo", 1, "2026-11-28T09:05:00+09:00"),
    ("2026-12-04", "회의 준비", "발표 자료 5장 만들기", "14:00", "15:00", "high", "done", "in_progress", 0, "2026-12-02T18:00:00+09:00"),
    ("2026-12-07", "대청소", None, None, None, "normal", "done", "in_progress", 0, "2026-12-06T20:00:00+09:00"),
    ("2026-12-07", "빨래", None, None, None, "normal", "done", "todo", 1, "2026-12-06T20:01:00+09:00"),
    ("2026-12-07", "분리수거", "수거일이 화요일로 바뀜", None, None, "low", "on_hold", None, 0, "2026-12-06T20:02:00+09:00"),
    ("2026-12-15", "운동", None, "07:00", "08:00", "normal", "done", "in_progress", 0, "2026-12-14T22:00:00+09:00"),
    ("2026-12-18", "친구 약속", "강남역 2번 출구", "19:00", None, "normal", "done", "todo", 0, "2026-12-16T12:00:00+09:00"),
    ("2026-12-18", "영화 보기", None, "21:00", None, "low", "todo", None, 0, "2026-12-16T12:05:00+09:00"),
    ("2026-12-22", "운동하기", None, "07:00", "08:00", "normal", "in_progress", None, 0, "2026-12-21T21:00:00+09:00"),
    ("2026-12-22", "장보기", "우유, 계란, 두부", "18:00", None, "high", "todo", None, 0, "2026-12-21T21:05:00+09:00"),
    ("2026-12-22", "책 30쪽 읽기", None, None, None, "low", "done", "in_progress", 0, "2026-12-21T21:10:00+09:00"),
    ("2026-12-24", "크리스마스 선물 사기", "가족 선물 3개", None, None, "high", "todo", None, 0, "2026-12-21T21:20:00+09:00"),
    ("2026-12-25", "가족 저녁 식사", "케이크 찾아오기", "18:00", "20:00", "high", "todo", None, 0, "2026-12-21T21:30:00+09:00"),
    ("2026-12-25", "크리스마스 카드 쓰기", None, None, None, "normal", "todo", None, 1, "2026-12-21T21:35:00+09:00"),
]


def to_time(text):
    if text is None:
        return None
    return dt.time.fromisoformat(text)


def make_todo(user_id, row):
    date, title, memo, start, end, priority, status, previous, position, created = row
    created_at = dt.datetime.fromisoformat(created)
    return Todo(
        user_id=user_id,
        date=dt.date.fromisoformat(date),
        title=title,
        memo=memo,
        start_time=to_time(start),
        end_time=to_time(end),
        priority=Priority(priority),
        status=Status(status),
        previous_status=Status(previous) if previous else None,
        position=position,
        created_at=created_at,
        updated_at=created_at,
    )


def main():
    if not settings.database_url.startswith("sqlite"):
        print("예시 데이터는 개발용 SQLite DB에만 넣을 수 있습니다.")
        return

    models.SQLModel.metadata.drop_all(engine)
    create_db_and_tables()

    with Session(engine) as session:
        user = User(email=SAMPLE_EMAIL, hashed_password=hash_password(SAMPLE_PASSWORD))
        session.add(user)
        session.commit()
        session.refresh(user)

        for row in SAMPLE_TODOS:
            session.add(make_todo(user.id, row))
        session.commit()

        user_count = session.exec(select(func.count()).select_from(User)).one()
        todo_count = session.exec(select(func.count()).select_from(Todo)).one()

    print("DB를 새로 만들고 예시 데이터를 넣었습니다.")
    print(f"- users: {user_count}명 ({SAMPLE_EMAIL} / {SAMPLE_PASSWORD})")
    print(f"- todos: {todo_count}개")


if __name__ == "__main__":
    main()
