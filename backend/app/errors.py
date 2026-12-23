from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

MESSAGES = {
    "missing": "필요한 값이 빠졌습니다",
    "date_parsing": "잘못된 날짜입니다",
    "date_from_datetime_parsing": "잘못된 날짜입니다",
    "date_from_datetime_inexact": "잘못된 날짜입니다",
    "date_type": "잘못된 날짜입니다",
    "time_parsing": "잘못된 시각입니다",
    "time_type": "잘못된 시각입니다",
    "enum": "허용되지 않는 값입니다",
    "int_parsing": "숫자가 필요합니다",
    "string_type": "글자가 필요합니다",
    "bool_parsing": "true 또는 false가 필요합니다",
    "bool_type": "true 또는 false가 필요합니다",
    "list_type": "목록이 필요합니다",
    "int_type": "숫자가 필요합니다",
    "json_invalid": "요청 형식이 올바르지 않습니다",
    "model_attributes_type": "요청 형식이 올바르지 않습니다",
}


async def validation_error_handler(request: Request, exc: RequestValidationError):
    error = exc.errors()[0]
    message = MESSAGES.get(error["type"], error["msg"])
    return JSONResponse(status_code=422, content={"detail": message})
