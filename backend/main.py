"""Convenience entrypoint so you can run: `uvicorn main:app --reload` from the backend folder.

This delegates to the real FastAPI app defined in `app/main.py`.
"""

from app.main import app  # noqa: F401
