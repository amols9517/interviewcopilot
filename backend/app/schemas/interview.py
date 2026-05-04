from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from app.models.interview import QuestionType, InterviewStatus

class StartInterviewRequest(BaseModel):
    user_id: str = Field(..., description="User identifier")
    company: str = Field(..., description="Company name (e.g., Amazon, Google)")
    role: str = Field(..., description="Role (e.g., SDE1, Backend Developer)")
    difficulty: Optional[str] = Field("medium", description="Difficulty level: easy, medium, hard")

class StartInterviewResponse(BaseModel):
    interview_id: str
    status: InterviewStatus
    message: str

class NextQuestionRequest(BaseModel):
    interview_id: str = Field(..., description="Interview session ID")

class NextQuestionResponse(BaseModel):
    question_id: str
    question: str
    type: str
    question_number: int
    is_interview_complete: bool = False

class SubmitAnswerRequest(BaseModel):
    interview_id: str = Field(..., description="Interview session ID")
    question_id: str = Field(..., description="Question ID")
    answer: str = Field(..., description="User's answer")

class EvaluationResponse(BaseModel):
    score: float = Field(..., ge=0, le=10, description="Score from 0 to 10")
    strengths: List[str] = Field(default_factory=list, description="List of strengths")
    weaknesses: List[str] = Field(default_factory=list, description="List of weaknesses")
    improved_answer: str = Field(..., description="Improved version of the answer")
    feedback: str = Field(..., description="Detailed feedback")

class GetFeedbackRequest(BaseModel):
    interview_id: str = Field(..., description="Interview session ID")

class FeedbackResponse(BaseModel):
    interview_id: str
    overall_score: float
    overall_feedback: str
    question_evaluations: List[Dict[str, Any]]
    strengths: List[str]
    weaknesses: List[str]
    recommendations: List[str]
    encouragement: Optional[str] = ""

class InterviewHistoryResponse(BaseModel):
    interviews: List[Dict[str, Any]]
    total_interviews: int
    average_score: Optional[float] = None

class CompanyResponse(BaseModel):
    name: str
    roles: List[str]

class AvailableCompaniesResponse(BaseModel):
    companies: List[CompanyResponse]
