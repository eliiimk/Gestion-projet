from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, projects, tasks

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Gestion de Projet API",
    description="API REST pour l'application de gestion de projet (Test technique Mentor)",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the client origin (e.g. ["http://localhost:5173"])
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(tasks.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Bienvenue sur l'API de Gestion de Projet. Accédez à la documentation sur /docs"
    }
