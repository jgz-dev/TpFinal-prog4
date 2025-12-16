from fastapi import Request
from fastapi.responses import JSONResponse
from fastapi import status
from sqlalchemy.exc import IntegrityError


def http_error_response(status_code: int, message: str, errors: dict | None = None):
    body = {"detail": message}
    if errors:
        body["errors"] = errors
    return JSONResponse(status_code=status_code, content=body)


async def integrity_error_handler(request: Request, exc: IntegrityError):
    # Generic DB integrity error handler (e.g., unique constraint)
    return http_error_response(status.HTTP_400_BAD_REQUEST, "Violación de integridad de datos", {
        "db_error": str(exc.orig) if getattr(exc, "orig", None) else str(exc)
    })
