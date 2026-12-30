from fastapi import FastAPI
from routers import locations
from routers import weather
from routers import marine
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends
from sqlalchemy import text
from sqlalchemy.orm import Session
from database import get_db
from fastapi.middleware.cors import CORSMiddleware 
# Database connection dependency (Database Team)
from routers import fish

app = FastAPI(
    title="Marsa API",
    description="Smart Marine Fishing Platform",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
# Allow the local frontend to access the API during development.
# Replace these origins with the deployed frontend URL in production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["Content-Type"],
)

# Register Locations Router
app.include_router(locations.router)

app.include_router(weather.router)
app.include_router(marine.router)
app.include_router(fish.router)

@app.get("/")
def home():
    return {
        "message": "Welcome to Marsa Backend!",
        "status": "Running"
    }



# Database Health Check Endpoint
# Verifies active connection to MySQL (seafinder)
@app.get("/health/db", tags=["Database Health"])
def check_database_connection(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "connected", "database": "seafinder"}