from fastapi import FastAPI
from routers import locations
from routers import weather
from routers import marine
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends
from sqlalchemy import text
from sqlalchemy.orm import Session
from database import get_db
# Database connection dependency (Database Team)


app = FastAPI(
    title="SeaFinder API",
    description="Smart Marine Fishing Platform",
    version="1.0.0"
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

@app.get("/")
def home():
    return {
        "message": "Welcome to SeaFinder Backend!",
        "status": "Running"
    }



# Database Health Check Endpoint
# Verifies active connection to MySQL (seafinder)
@app.get("/health/db", tags=["Database Health"])
def check_database_connection(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "connected", "database": "seafinder"}