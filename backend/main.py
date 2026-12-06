from fastapi import FastAPI
from routers import locations
#from routers import weather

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
