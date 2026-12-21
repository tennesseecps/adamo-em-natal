from app.agenda import router as agenda_router
from app.collaboration import router as collaboration_router
from app.auth import router as auth_router
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.database import initialize, check_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize()
    yield

app = FastAPI(
    title="Adamo em Natal API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv(
            "CORS_ORIGIN",
            "https://tennesseecps.github.io"
        ),
        "https://natal.tennesseelabs.com.br",
        "http://127.0.0.1:4173",
        "http://localhost:4173",
    ],
    allow_credentials=False,
    allow_methods=[
        "GET", "POST", "PUT",
        "PATCH", "DELETE", "OPTIONS"
    ],
    allow_headers=[
        "Content-Type", "Authorization"
    ],
)

@app.get("/health")
def health():
    try:
        if not check_database():
            raise RuntimeError("Database unavailable")
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable",
        )
    return {
        "status": "ok",
        "service": "adamo-em-natal",
        "version": "0.1.0",
        "database": "ok",
    }

app.include_router(auth_router)

app.include_router(collaboration_router)

app.include_router(agenda_router)
