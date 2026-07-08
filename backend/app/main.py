from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import mto

app = FastAPI(title="ISO-GEN API", version="2.4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(mto.router, prefix="/api/mto", tags=["mto"])

@app.get("/api/health")
def health_check():
    return {"status": "ok", "backend": "fastapi"}
