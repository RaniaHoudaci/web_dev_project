from fastapi import FastAPI
from routers import locations
#from routers import weather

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

# Register Locations Router
app.include_router(locations.router)

#app.include_router(weather.router)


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