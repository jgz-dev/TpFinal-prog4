"""Seed script: carga datos de ejemplo en la base por primera vez.

Uso (desde la carpeta backend):
  python seed.py

Si ya hay rutinas cargadas, no hace cambios.
"""

from __future__ import annotations

from sqlmodel import Session, select

from app.core.database import get_engine, init_db
from app.models.rutina import Rutina, Ejercicio, DiaSemana


def seed() -> None:
    init_db()
    engine = get_engine()

    with Session(engine) as session:
        exists = session.exec(select(Rutina).limit(1)).first()
        if exists is not None:
            print("Seed: ya existen rutinas. No se insertaron datos.")
            return

        rutina1 = Rutina(
            nombre="Rutina Full Body (Ejemplo)",
            descripcion="Rutina de ejemplo para probar el sistema.",
        )
        rutina1.ejercicios = [
            Ejercicio(
                nombre="Sentadillas",
                dia_semana=DiaSemana.Lunes,
                series=4,
                repeticiones=8,
                peso=60,
                notas="Mantener espalda neutra",
                orden=0,
            ),
            Ejercicio(
                nombre="Press de banca",
                dia_semana=DiaSemana.Lunes,
                series=4,
                repeticiones=8,
                peso=50,
                notas=None,
                orden=1,
            ),
            Ejercicio(
                nombre="Peso muerto rumano",
                dia_semana=DiaSemana.Miércoles,
                series=3,
                repeticiones=10,
                peso=50,
                notas="Controlar bajada",
                orden=0,
            ),
            Ejercicio(
                nombre="Dominadas",
                dia_semana=DiaSemana.Miércoles,
                series=3,
                repeticiones=6,
                peso=None,
                notas="Si es necesario, usar asistencia",
                orden=1,
            ),
        ]

        rutina2 = Rutina(
            nombre="Hipertrofia Upper/Lower (Ejemplo)",
            descripcion="Rutina de ejemplo con días separados.",
        )
        rutina2.ejercicios = [
            Ejercicio(
                nombre="Press militar",
                dia_semana=DiaSemana.Martes,
                series=3,
                repeticiones=10,
                peso=30,
                notas=None,
                orden=0,
            ),
            Ejercicio(
                nombre="Remo con barra",
                dia_semana=DiaSemana.Martes,
                series=3,
                repeticiones=10,
                peso=40,
                notas=None,
                orden=1,
            ),
            Ejercicio(
                nombre="Prensa",
                dia_semana=DiaSemana.Jueves,
                series=4,
                repeticiones=12,
                peso=140,
                notas=None,
                orden=0,
            ),
            Ejercicio(
                nombre="Curl femoral",
                dia_semana=DiaSemana.Jueves,
                series=3,
                repeticiones=12,
                peso=45,
                notas=None,
                orden=1,
            ),
        ]

        session.add(rutina1)
        session.add(rutina2)
        session.commit()

        print("Seed: datos de ejemplo cargados (2 rutinas).")


if __name__ == "__main__":
    seed()
