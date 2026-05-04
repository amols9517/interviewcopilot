from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="Interview Copilot API",
    description="AI-Powered Real-Time Interview Preparation Assistant",
    version="1.0.0"
)

# CORS configuration
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {
        "message": "Interview Copilot API",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    groq_configured = bool(os.getenv("GROQ_API_KEY", "")) and os.getenv("GROQ_API_KEY") != "your_groq_api_key_here"
    return {
        "status": "healthy",
        "ai_provider": "groq" if groq_configured else "fallback (no API key)",
        "model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile") if groq_configured else "none"
    }

# Import and include routers
from app.api.interview import router as interview_router
app.include_router(interview_router)

# Load questions into RAG on startup
@app.on_event("startup")
async def startup_event():
    """Load the questions dataset into the RAG retriever on server startup."""
    try:
        from app.services.interview_service import InterviewService
        service = InterviewService()
        from data.questions_dataset import get_questions_dataset
        questions = get_questions_dataset()
        service.retriever.add_questions(questions)
        print(f"✅ Loaded {len(questions)} questions into RAG system")
        
        groq_key = os.getenv("GROQ_API_KEY", "")
        if groq_key and groq_key != "your_groq_api_key_here":
            print(f"✅ Groq AI configured with model: {os.getenv('GROQ_MODEL', 'llama-3.3-70b-versatile')}")
        else:
            print("⚠️  No Groq API key configured - using fallback mode (still works!)")
            print("   Get a FREE key at: https://console.groq.com")
    except Exception as e:
        print(f"⚠️  Warning during startup: {e}")

if __name__ == "__main__":
    import uvicorn
    host = os.getenv("API_HOST", "0.0.0.0")
    port = int(os.getenv("API_PORT", "8000"))
    debug = os.getenv("DEBUG", "True").lower() == "true"
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=debug
    )
