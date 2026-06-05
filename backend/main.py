from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from dotenv import load_dotenv

# Import routers
from routes import auth, academic, sports

# Load environment variables
load_dotenv()

app = FastAPI(
    title="ASTRA API",
    description="Academic & Sports Tracking for Regional Academies - Core API Engine",
    version="2.0.0"
)

# CORS configuration — supports local dev + production deployment
frontend_url = os.getenv("FRONTEND_URL", "")
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://astracom.vercel.app",
]
# Add any custom frontend URL from environment
if frontend_url:
    origins.append(frontend_url)
# In production, also allow any vercel.app subdomain
if os.getenv("ENV") == "production":
    origins.append("https://*.vercel.app")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for demo/pilot phase
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount core routers
app.include_router(auth.router)
app.include_router(academic.router)
app.include_router(sports.router)

# Auto-initialize and seed database on startup
@app.on_event("startup")
def startup_event():
    from database import engine, Base
    from models import School
    from database import SessionLocal
    from services.vision_client import create_vision_client

    # Create all tables
    Base.metadata.create_all(bind=engine)

    _, vision_status = create_vision_client()
    if vision_status.get("enabled"):
        print(
            f"[STARTUP] Google Cloud Vision OCR ready "
            f"(project={vision_status.get('project_id')})."
        )
    else:
        print(
            "[STARTUP] Google Cloud Vision OCR not configured — "
            f"reason: {vision_status.get('error')}"
        )
    # Check if already seeded
    db = SessionLocal()
    try:
        existing = db.query(School).first()
        if not existing:
            print("[STARTUP] No data found. Running seed...")
            db.close()
            import seed  # This runs the seed script
        else:
            print(f"[STARTUP] Database already seeded ({existing.name}). Skipping.")
            db.close()
    except Exception as e:
        print(f"[STARTUP] Seed check error (non-fatal): {e}")
        db.close()

@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "message": "Welcome to ASTRA API Engine",
        "version": "2.0.0",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    # Run uvicorn server
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
