from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.database import SessionDep
from app.models import User
from app.security import read_user_id

bearer_scheme = HTTPBearer(auto_error=False)


def login_required() -> HTTPException:
    return HTTPException(
        status_code=401,
        detail="다시 로그인해 주세요",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    session: SessionDep,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> User:
    if credentials is None:
        raise login_required()
    user_id = read_user_id(credentials.credentials)
    if user_id is None:
        raise login_required()
    user = session.get(User, user_id)
    if user is None:
        raise login_required()
    return user


CurrentUserDep = Annotated[User, Depends(get_current_user)]
