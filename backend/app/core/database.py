from __future__ import annotations
from contextlib import contextmanager
from typing import Iterator

from sqlmodel import SQLModel, create_engine, Session
from sqlalchemy.engine import Engine
from sqlalchemy.orm import sessionmaker

from .config import settings

_engine: Engine | None = None
_SessionLocal: sessionmaker | None = None


def get_engine() -> Engine:
    global _engine, _SessionLocal
    if _engine is None:
        url = settings.database_url
        _engine = create_engine(url, echo=settings.sql_echo, pool_pre_ping=True)
        _SessionLocal = sessionmaker(bind=_engine, class_=Session, expire_on_commit=False, autocommit=False, autoflush=False)
    return _engine


def get_session() -> Iterator[Session]:
    global _SessionLocal
    if _SessionLocal is None:
        get_engine()
    assert _SessionLocal is not None
    with _SessionLocal() as session:
        yield session


def init_db() -> None:
    engine = get_engine()
    # Import models so SQLModel knows the tables
    from ..models.rutina import Rutina  # noqa: F401
    from ..models.ejercicio import Ejercicio  # noqa: F401
    SQLModel.metadata.create_all(engine)
