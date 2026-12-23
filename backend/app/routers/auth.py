from fastapi import APIRouter, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from app.database import SessionDep
from app.deps import CurrentUserDep
from app.models import User
from app.schemas import LoginRequest, SignupRequest, TokenResponse, UserRead
from app.security import DUMMY_HASH, create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


def find_user(session: Session, email: str) -> User | None:
    return session.exec(select(User).where(User.email == email)).first()


def already_registered() -> HTTPException:
    return HTTPException(status_code=409, detail="이미 가입된 이메일입니다")


@router.post("/signup", response_model=UserRead, status_code=201)
def signup(data: SignupRequest, session: SessionDep):
    if find_user(session, data.email) is not None:
        raise already_registered()

    user = User(email=data.email, hashed_password=hash_password(data.password))
    session.add(user)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise already_registered()
    session.refresh(user)
    return user


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, session: SessionDep):
    user = find_user(session, data.email.strip().lower())
    hashed = user.hashed_password if user else DUMMY_HASH
    password_ok = verify_password(data.password, hashed)
    if user is None or not password_ok:
        raise HTTPException(status_code=401, detail="이메일 또는 비밀번호가 올바르지 않습니다")
    return TokenResponse(access_token=create_access_token(user.id))


@router.get("/me", response_model=UserRead)
def me(user: CurrentUserDep):
    return user
