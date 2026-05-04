from fastapi import APIRouter, HTTPException
from app.schemas.interview import (
    StartInterviewRequest, StartInterviewResponse,
    NextQuestionRequest, NextQuestionResponse,
    SubmitAnswerRequest, EvaluationResponse,
    GetFeedbackRequest, FeedbackResponse,
    InterviewHistoryResponse, AvailableCompaniesResponse
)
from app.services.interview_service import InterviewService

router = APIRouter(prefix="/api/interview", tags=["interview"])
interview_service = InterviewService()

@router.post("/start", response_model=StartInterviewResponse)
async def start_interview(request: StartInterviewRequest):
    """Start a new interview session."""
    try:
        result = interview_service.start_interview(
            user_id=request.user_id,
            company=request.company,
            role=request.role,
            difficulty=request.difficulty
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/next-question", response_model=NextQuestionResponse)
async def get_next_question(request: NextQuestionRequest):
    """Get the next question in the interview."""
    try:
        result = interview_service.get_next_question(request.interview_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/submit-answer", response_model=EvaluationResponse)
async def submit_answer(request: SubmitAnswerRequest):
    """Submit an answer and get evaluation."""
    try:
        result = interview_service.submit_answer(
            interview_id=request.interview_id,
            question_id=request.question_id,
            answer=request.answer
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/feedback", response_model=FeedbackResponse)
async def get_feedback(request: GetFeedbackRequest):
    """Get comprehensive feedback for the interview."""
    try:
        result = interview_service.get_feedback(request.interview_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history/{user_id}", response_model=InterviewHistoryResponse)
async def get_history(user_id: str):
    """Get interview history for a user."""
    try:
        result = interview_service.get_history(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/companies", response_model=AvailableCompaniesResponse)
async def get_companies():
    """Get list of available companies and roles."""
    try:
        result = interview_service.get_available_companies()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
