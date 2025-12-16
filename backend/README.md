# Backend - Sistema de Gestión de Rutinas de Gimnasio

API RESTful desarrollada con FastAPI para la gestión de rutinas de entrenamiento.

## Requisitos Previos

- Python 3.10 o superior
- PostgreSQL 12 o superior instalado y ejecutándose
- pip (gestor de paquetes de Python)

## Instalación

### 1. Crear y activar entorno virtual

```bash
# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# En Windows (CMD / Git Bash):
venv\Scripts\activate

# En Windows PowerShell (recomendado):
.\venv\Scripts\Activate.ps1

# En Linux/Mac:
source venv/bin/activate
```

### 2. Instalar dependencias

```bash
pip install -r requirements.txt
```

## Configuración de la Base de Datos

### 1. Crear la base de datos en PostgreSQL

```bash
# Conectarse a PostgreSQL como superusuario
psql -U postgres

# Crear la base de datos
CREATE DATABASE rutinas_db;

# Salir de psql
\q
```

### 2. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto backend con el siguiente contenido.

Tip: podés copiar el ejemplo incluido y editar credenciales:

```bash
copy .env.example .env
```

```env
# Conexión a PostgreSQL
DATABASE_URL=postgresql+psycopg://postgres:TU_PASSWORD@localhost:5432/rutinas_db

# Opcional: activar logs SQL para debugging
SQL_ECHO=false

# Opcional: entorno
APP_ENV=dev
```

**Importante:** Reemplazar `TU_PASSWORD` con la contraseña de tu usuario PostgreSQL.

#### Formato del string de conexión:

```
postgresql+psycopg://USUARIO:PASSWORD@HOST:PUERTO/NOMBRE_DB
```

- **USUARIO**: Usuario de PostgreSQL (por defecto: `postgres`)
- **PASSWORD**: Contraseña del usuario
- **HOST**: Servidor de la base de datos (por defecto: `localhost`)
- **PUERTO**: Puerto de PostgreSQL (por defecto: `5432`)
- **NOMBRE_DB**: Nombre de la base de datos (`rutinas_db`)

### 3. Inicialización de tablas

Las tablas se crean automáticamente al iniciar la aplicación por primera vez. SQLModel se encarga de crear el esquema basándose en los modelos definidos.

### Migraciones

No se usan migraciones en este proyecto: el esquema se crea automáticamente en el primer arranque (ideal para el alcance del TP).

## Ejecución

### Iniciar el servidor de desarrollo

```bash
uvicorn main:app --reload
```

### Cargar datos de ejemplo (primera vez)

Si querés iniciar el proyecto con información ya cargada (para probar el frontend sin tener que crear rutinas manualmente), ejecutá:

```bash
python seed.py
```

El script sólo inserta datos si la base está vacía.

La aplicación estará disponible en:
- **API**: http://127.0.0.1:8000
- **Documentación Swagger**: http://127.0.0.1:8000/docs
- **Documentación alternativa (ReDoc)**: http://127.0.0.1:8000/redoc

## Endpoints Disponibles

### Rutinas

- `GET /api/rutinas` - Listar todas las rutinas con resumen
- `GET /api/rutinas/{id}` - Obtener detalle completo de una rutina
- `GET /api/rutinas/buscar?nombre={texto}` - Buscar rutinas por nombre (búsqueda parcial, case-insensitive)
- `POST /api/rutinas` - Crear una nueva rutina con ejercicios
- `PUT /api/rutinas/{id}` - Actualizar una rutina existente
- `DELETE /api/rutinas/{id}` - Eliminar una rutina (elimina ejercicios en cascada)

### Health Check

- `GET /health` - Verificar estado de la API

## Estructura del Proyecto

```
backend/
├── app/
│   ├── api/
│   │   └── routers/
│   │       └── rutinas.py      # Endpoints de rutinas
│   ├── core/
│   │   ├── config.py           # Configuración y variables de entorno
│   │   ├── database.py         # Configuración de SQLModel/SQLAlchemy
│   │   └── errors.py           # Manejadores de errores
│   ├── models/
│   │   ├── rutina.py           # Modelos de Rutina, Ejercicio y DiaSemana
│   │   └── ejercicio.py        # Re-exportación de modelos
│   └── main.py                 # Aplicación FastAPI principal
├── .env                        # Variables de entorno (NO versionar)
├── main.py                     # Entry-point para `uvicorn main:app --reload`
├── requirements.txt            # Dependencias del proyecto
└── README.md                   # Este archivo
```

## Modelo de Datos

### Rutina
- `id`: Identificador único (auto-generado)
- `nombre`: Nombre de la rutina (único, requerido)
- `descripcion`: Descripción opcional
- `creada_en`: Timestamp de creación
- `ejercicios`: Lista de ejercicios asociados

### Ejercicio
- `id`: Identificador único (auto-generado)
- `rutina_id`: FK a Rutina
- `nombre`: Nombre del ejercicio (requerido)
- `dia_semana`: Día de la semana (enum: Lunes-Domingo)
- `series`: Número de series (entero positivo)
- `repeticiones`: Número de repeticiones (entero positivo)
- `peso`: Peso en kg (decimal opcional, para ejercicios con peso)
- `notas`: Observaciones adicionales (opcional)
- `orden`: Orden del ejercicio dentro del día (opcional)

## Validaciones Implementadas

- Nombre de rutina único
- Series y repeticiones deben ser números positivos
- Peso (si se proporciona) debe ser un número no negativo
- Día de la semana debe ser uno de los valores válidos
- Todos los campos requeridos deben estar presentes
- Códigos HTTP apropiados: 200, 201, 400, 404, 500

## Tecnologías Utilizadas

- **FastAPI**: Framework web moderno y rápido
- **SQLModel**: ORM basado en Pydantic y SQLAlchemy
- **PostgreSQL**: Base de datos relacional
- **Pydantic**: Validación de datos
- **Uvicorn**: Servidor ASGI
- **psycopg**: Driver PostgreSQL para Python

## Notas de Desarrollo

- El proyecto usa SQLModel 0.0.20 que integra SQLAlchemy 2.x
- Las relaciones entre Rutina y Ejercicio usan cascade delete
- La búsqueda de rutinas es case-insensitive y permite búsqueda parcial
- Los ejercicios se cargan con `selectinload` para optimizar queries
- El endpoint de actualización reemplaza completamente los ejercicios de la rutina
