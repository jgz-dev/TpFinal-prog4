from __future__ import annotations
from typing import List, Optional, cast as type_cast, TYPE_CHECKING

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import select, Session, col
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func, cast, Integer
from sqlalchemy.orm import selectinload

from ...core.database import get_session
from ...models.rutina import Rutina
from ...models.ejercicio import Ejercicio, DiaSemana
from pydantic import BaseModel, field_validator, ConfigDict

router = APIRouter(prefix="/api/rutinas", tags=["rutinas"])


# ---------- Schemas ----------
class EjercicioBase(BaseModel):
    nombre: str
    dia_semana: DiaSemana
    series: int
    repeticiones: int
    peso: Optional[float] = None
    notas: Optional[str] = None
    orden: Optional[int] = None

    @field_validator("series", "repeticiones")
    @classmethod
    def must_be_positive(cls, v: int):
        if v is None or v <= 0:
            raise ValueError("Debe ser un número positivo")
        return v

    @field_validator("peso")
    @classmethod
    def weight_non_negative(cls, v: Optional[float]):
        if v is not None and v < 0:
            raise ValueError("El peso debe ser un número positivo")
        return v


class EjercicioCreate(EjercicioBase):
    pass


class EjercicioRead(EjercicioBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class RutinaBase(BaseModel):
    nombre: str
    descripcion: Optional[str] = None


class RutinaCreate(RutinaBase):
    ejercicios: List[EjercicioCreate] = []


class RutinaUpdate(RutinaBase):
    ejercicios: List[EjercicioCreate] = []


class RutinaRead(RutinaBase):
    id: int
    creada_en: str
    ejercicios: List[EjercicioRead] = []
    model_config = ConfigDict(from_attributes=True)


class RutinaSummary(BaseModel):
    id: int
    nombre: str
    descripcion: Optional[str] = None
    creada_en: str
    total_ejercicios: int


# ---------- Endpoints ----------
@router.get("", response_model=List[RutinaSummary])
def listar_rutinas(session: Session = Depends(get_session)):
    # Query con joins - usamos col() para acceder a columnas SQLAlchemy
    stmt = (
        select(Rutina, func.count(col(Ejercicio.id)))  # type: ignore
        .outerjoin(Ejercicio, col(Ejercicio.rutina_id) == col(Rutina.id))  # type: ignore
        .group_by(col(Rutina.id))  # type: ignore
        .order_by(col(Rutina.creada_en).desc())  # type: ignore
    )
    rows = session.exec(stmt).all()
    summaries: List[RutinaSummary] = []
    for rutina, total in rows:
        summaries.append(RutinaSummary(
            id=rutina.id,  # type: ignore
            nombre=rutina.nombre,
            descripcion=rutina.descripcion,
            creada_en=rutina.creada_en.isoformat(),
            total_ejercicios=int(total or 0),
        ))
    return summaries


@router.get("/buscar", response_model=List[RutinaSummary])
def buscar_rutinas(nombre: str = Query(..., min_length=1), session: Session = Depends(get_session)):
    pattern = f"%{nombre}%"
    stmt = (
        select(Rutina, func.count(col(Ejercicio.id)))  # type: ignore
        .outerjoin(Ejercicio, col(Ejercicio.rutina_id) == col(Rutina.id))  # type: ignore
        .where(col(Rutina.nombre).ilike(pattern))  # type: ignore
        .group_by(col(Rutina.id))  # type: ignore
        .order_by(col(Rutina.nombre).asc())  # type: ignore
    )
    rows = session.exec(stmt).all()
    return [
        RutinaSummary(
            id=r.id,  # type: ignore
            nombre=r.nombre,
            descripcion=r.descripcion,
            creada_en=r.creada_en.isoformat(),
            total_ejercicios=int(total or 0),
        )
        for r, total in rows
    ]


@router.get("/{rutina_id}", response_model=RutinaRead)
def obtener_rutina(rutina_id: int, session: Session = Depends(get_session)):
    stmt = select(Rutina).options(selectinload(Rutina.ejercicios)).where(col(Rutina.id) == rutina_id)  # type: ignore
    rutina = session.exec(stmt).first()
    if not rutina:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rutina no encontrada")
    return RutinaRead(
        id=rutina.id,  # type: ignore
        nombre=rutina.nombre,
        descripcion=rutina.descripcion,
        creada_en=rutina.creada_en.isoformat(),
        ejercicios=[EjercicioRead.model_validate(e) for e in rutina.ejercicios],
    )


@router.post("", response_model=RutinaRead, status_code=status.HTTP_201_CREATED)
def crear_rutina(payload: RutinaCreate, session: Session = Depends(get_session)):
    # Unicidad de nombre
    exists = session.exec(select(Rutina).where(col(Rutina.nombre) == payload.nombre)).first()  # type: ignore
    if exists:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El nombre de la rutina ya existe")

    rutina = Rutina(nombre=payload.nombre, descripcion=payload.descripcion)
    session.add(rutina)
    session.flush()  # Get rutina.id before adding ejercicios
    for ej in payload.ejercicios:
        rutina.ejercicios.append(Ejercicio(
            rutina_id=rutina.id,  # type: ignore
            nombre=ej.nombre,
            dia_semana=ej.dia_semana,
            series=ej.series,
            repeticiones=ej.repeticiones,
            peso=ej.peso,
            notas=ej.notas,
            orden=ej.orden,
        ))
    try:
        session.commit()
        session.refresh(rutina)
    except IntegrityError as e:
        session.rollback()
        # Por si la unicidad falla a nivel DB
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Violación de integridad de datos") from e

    return RutinaRead(
        id=rutina.id,  # type: ignore
        nombre=rutina.nombre,
        descripcion=rutina.descripcion,
        creada_en=rutina.creada_en.isoformat(),
        ejercicios=[EjercicioRead.model_validate(e) for e in rutina.ejercicios],
    )


@router.put("/{rutina_id}", response_model=RutinaRead)
def actualizar_rutina(rutina_id: int, payload: RutinaUpdate, session: Session = Depends(get_session)):
    rutina = session.get(Rutina, rutina_id)
    if not rutina:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rutina no encontrada")

    # Si cambia nombre, validar unicidad
    if payload.nombre != rutina.nombre:
        exists = session.exec(select(Rutina).where(col(Rutina.nombre) == payload.nombre, col(Rutina.id) != rutina_id)).first()  # type: ignore
        if exists:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El nombre de la rutina ya existe")

    rutina.nombre = payload.nombre
    rutina.descripcion = payload.descripcion

    # Reemplazo total de ejercicios: eliminar actuales e insertar nuevos
    current = session.exec(select(Ejercicio).where(col(Ejercicio.rutina_id) == rutina_id)).all()  # type: ignore
    for e in current:
        session.delete(e)
    session.flush()

    # Insertar nuevos ejercicios
    nuevos_ejercicios = []
    for ej in payload.ejercicios:
        nuevo = Ejercicio(
            rutina_id=rutina_id,
            nombre=ej.nombre,
            dia_semana=ej.dia_semana,
            series=ej.series,
            repeticiones=ej.repeticiones,
            peso=ej.peso,
            notas=ej.notas,
            orden=ej.orden,
        )
        session.add(nuevo)
        nuevos_ejercicios.append(nuevo)

    try:
        session.commit()
        session.refresh(rutina)
    except IntegrityError as e:
        session.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Violación de integridad de datos") from e

    return RutinaRead(
        id=rutina.id,  # type: ignore
        nombre=rutina.nombre,
        descripcion=rutina.descripcion,
        creada_en=rutina.creada_en.isoformat(),
        ejercicios=[EjercicioRead.model_validate(e) for e in nuevos_ejercicios],
    )


@router.delete("/{rutina_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_rutina(rutina_id: int, session: Session = Depends(get_session)):
    rutina = session.get(Rutina, rutina_id)
    if not rutina:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rutina no encontrada")

    session.delete(rutina)
    session.commit()
    return None
