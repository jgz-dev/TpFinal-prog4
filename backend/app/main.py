from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError

from .core.database import init_db
from .core.errors import integrity_error_handler
from .api.routers.rutinas import router as rutinas_router

app = FastAPI(title="Rutinas API", version="1.0.0")

# CORS: permitir frontend local por defecto
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Handlers de errores
app.add_exception_handler(IntegrityError, integrity_error_handler)


@app.on_event("startup")
def on_startup():
    init_db()


# Routers
app.include_router(rutinas_router)


@app.get("/health")
def health():
    return {"status": "ok"}
