"""
Global Exception Handlers for FastAPI.
Provides standardized error responses across the application.
"""
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from pydantic import ValidationError
import logging




logger = logging.getLogger(__name__)


class AppException(Exception):
    """Base application exception."""
    def __init__(self, error_type: str, message: str, status_code: int = 400):
        self.error_type = error_type
        self.message = message
        self.status_code = status_code
        super().__init__(message)


def create_error_response(error_type: str, message: str, status_code: int = 400) -> JSONResponse:
    """Create standardized error response."""
    return JSONResponse(
        status_code=status_code,
        content={
            "error": error_type,
            "message": message
        }
    )


async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    """Handle custom application exceptions."""
    logger.warning(f"AppException: {exc.error_type} - {exc.message}")
    return create_error_response(exc.error_type, exc.message, exc.status_code)






async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    """Handle database errors."""
    logger.error(f"Database error: {str(exc)}")
    
    if isinstance(exc, IntegrityError):
        return create_error_response(
            "DATABASE_CONFLICT",
            "This operation conflicts with existing data. Please check for duplicates.",
            409
        )
    
    return create_error_response(
        "DATABASE_ERROR",
        "A database error occurred. Please try again later.",
        500
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Handle Pydantic validation errors."""
    errors = exc.errors()
    first_error = errors[0] if errors else {}
    field = ".".join(str(loc) for loc in first_error.get("loc", []))
    msg = first_error.get("msg", "Validation error")
    
    return create_error_response(
        "VALIDATION_ERROR",
        f"Invalid input for '{field}': {msg}",
        422
    )


async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """Handle HTTP exceptions with standardized format."""
    error_type_map = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        409: "CONFLICT",
        429: "TOO_MANY_REQUESTS",
        500: "INTERNAL_ERROR"
    }
    
    return create_error_response(
        error_type_map.get(exc.status_code, "HTTP_ERROR"),
        exc.detail,
        exc.status_code
    )


async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all handler for unhandled exceptions."""
    logger.exception(f"Unhandled exception: {str(exc)}")
    return create_error_response(
        "INTERNAL_ERROR",
        "An unexpected error occurred. Please try again later.",
        500
    )


def register_exception_handlers(app):
    """Register all exception handlers with the FastAPI app."""
    app.add_exception_handler(AppException, app_exception_handler)
    app.add_exception_handler(SQLAlchemyError, sqlalchemy_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(HTTPException, http_exception_handler)
    app.add_exception_handler(Exception, generic_exception_handler)
