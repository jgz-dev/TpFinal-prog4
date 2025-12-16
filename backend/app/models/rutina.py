from datetime import datetime
from enum import Enum
from typing import List, Optional, TYPE_CHECKING

from sqlalchemy import Column, UniqueConstraint
from sqlalchemy import Enum as SAEnum
from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    pass


class DiaSemana(str, Enum):
    Lunes = "Lunes"
    Martes = "Martes"
    Miércoles = "Miércoles"
    Jueves = "Jueves"
    Viernes = "Viernes"
    Sábado = "Sábado"
    Domingo = "Domingo"


class Rutina(SQLModel, table=True):
    __tablename__ = "rutinas"
    __table_args__ = (
        UniqueConstraint("nombre", name="uq_rutinas_nombre"),
    )

    id: Optional[int] = Field(default=None, primary_key=True)
    nombre: str = Field(index=True, max_length=255)
    descripcion: Optional[str] = Field(default=None, max_length=2000)
    creada_en: datetime = Field(default_factory=datetime.utcnow, nullable=False)

    ejercicios: List["Ejercicio"] = Relationship(back_populates="rutina", sa_relationship_kwargs={
        "cascade": "all, delete-orphan",
        "lazy": "selectin",
    })


class Ejercicio(SQLModel, table=True):
    __tablename__ = "ejercicios"

    id: Optional[int] = Field(default=None, primary_key=True)
    rutina_id: int = Field(foreign_key="rutinas.id")

    nombre: str = Field(max_length=255)
    dia_semana: DiaSemana = Field(sa_column=Column(SAEnum(DiaSemana, native_enum=False)))
    series: int = Field(gt=0)
    repeticiones: int = Field(gt=0)
    peso: Optional[float] = Field(default=None, ge=0)
    notas: Optional[str] = Field(default=None, max_length=1000)
    orden: Optional[int] = Field(default=None, ge=0)

    rutina: Rutina = Relationship(back_populates="ejercicios")

