from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, cv, assessments, proctoring

# Create Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SkillCert Pro API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(cv.router)
app.include_router(assessments.router)
app.include_router(proctoring.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to SkillCert Pro API (Full Version)"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
