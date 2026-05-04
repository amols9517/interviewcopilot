from typing import Dict, Any, List, Optional
import uuid
from datetime import datetime
from app.models.interview import Interview, Question, InterviewStatus, QuestionType
from app.agents.question_generator_agent import QuestionGeneratorAgent
from app.agents.answer_evaluation_agent import AnswerEvaluationAgent
from app.agents.feedback_generator_agent import FeedbackGeneratorAgent
from app.ai.rag.retriever import QuestionRetriever
from app.ai.embeddings.embedding_service import EmbeddingService

class InterviewService:
    # Shared state across instances
    _retriever = None
    _embedding_service = None

    def __init__(self):
        self.interviews: Dict[str, Interview] = _interview_store
        
        if InterviewService._embedding_service is None:
            InterviewService._embedding_service = EmbeddingService()
        if InterviewService._retriever is None:
            InterviewService._retriever = QuestionRetriever(InterviewService._embedding_service)
        
        self.embedding_service = InterviewService._embedding_service
        self.retriever = InterviewService._retriever
        self.question_generator = QuestionGeneratorAgent()
        self.answer_evaluator = AnswerEvaluationAgent()
        self.feedback_generator = FeedbackGeneratorAgent()

    def start_interview(self, user_id: str, company: str, role: str, 
                       difficulty: str = "medium") -> Dict[str, Any]:
        """Start a new interview session."""
        interview_id = str(uuid.uuid4())
        
        interview = Interview(
            id=interview_id,
            user_id=user_id,
            company=company,
            role=role,
            difficulty=difficulty,
            status=InterviewStatus.CREATED,
            created_at=datetime.utcnow()
        )
        
        self.interviews[interview_id] = interview
        
        return {
            "interview_id": interview_id,
            "status": interview.status,
            "message": f"Interview session created for {company} - {role} ({difficulty})"
        }

    def get_next_question(self, interview_id: str) -> Dict[str, Any]:
        """Get the next question for the interview."""
        interview = self.interviews.get(interview_id)
        
        if not interview:
            raise ValueError("Interview not found")
        
        interview.status = InterviewStatus.IN_PROGRESS
        
        difficulty = interview.difficulty
        
        # Determine question type (rotate through types)
        question_types = [QuestionType.DSA, QuestionType.BEHAVIORAL, QuestionType.SYSTEM_DESIGN]
        current_type = question_types[len(interview.questions) % len(question_types)]
        
        # Retrieve relevant questions using RAG
        retrieved_questions = self.retriever.retrieve(
            query=f"{interview.company} {interview.role} interview",
            company=interview.company,
            role=interview.role,
            difficulty=difficulty,
            question_type=current_type,
            top_k=5
        )
        
        # Prepare conversation history
        history = []
        for q in interview.questions:
            if q.answer:
                history.append({
                    "question": q.question,
                    "answer": q.answer,
                    "score": q.score
                })
        
        # Build context from retrieved questions
        context_str = "\n".join([f"- {q['question']}" for q in retrieved_questions])

        # Generate question using agent
        question_data = self.question_generator.generate_question(
            company=interview.company,
            role=interview.role,
            difficulty=difficulty,
            q_type=current_type,
            context=context_str,
            history=history
        )
        
        # Create question object
        question = Question(
            id=str(uuid.uuid4()),
            type=QuestionType(question_data.get("type", current_type)),
            question=question_data["question"],
            timestamp=datetime.utcnow()
        )
        
        interview.questions.append(question)
        interview.updated_at = datetime.utcnow()
        
        return {
            "question_id": question.id,
            "question": question.question,
            "type": question.type,
            "question_number": len(interview.questions),
            "is_interview_complete": question_data.get("is_complete", False)
        }

    def submit_answer(self, interview_id: str, question_id: str, 
                     answer: str) -> Dict[str, Any]:
        """Submit and evaluate an answer."""
        interview = self.interviews.get(interview_id)
        
        if not interview:
            raise ValueError("Interview not found")
        
        # Find the question
        question = None
        for q in interview.questions:
            if q.id == question_id:
                question = q
                break
        
        if not question:
            raise ValueError("Question not found")
        
        # Update question with answer
        question.answer = answer
        
        # Evaluate answer using agent
        evaluation = self.answer_evaluator.execute({
            "question": question.question,
            "answer": answer,
            "question_type": question.type,
            "company": interview.company,
            "role": interview.role
        })
        
        # Update question with evaluation
        question.score = evaluation["score"]
        question.strengths = evaluation["strengths"]
        question.weaknesses = evaluation["weaknesses"]
        question.improved_answer = evaluation["improved_answer"]
        
        interview.updated_at = datetime.utcnow()
        
        return {
            "score": question.score,
            "strengths": question.strengths,
            "weaknesses": question.weaknesses,
            "improved_answer": question.improved_answer,
            "feedback": evaluation["feedback"]
        }

    def get_feedback(self, interview_id: str) -> Dict[str, Any]:
        """Get comprehensive feedback for the interview."""
        interview = self.interviews.get(interview_id)
        
        if not interview:
            raise ValueError("Interview not found")
        
        # Mark interview as completed
        interview.status = InterviewStatus.COMPLETED
        interview.completed_at = datetime.utcnow()
        
        # Generate feedback using agent
        feedback = self.feedback_generator.execute({
            "interview_data": interview.model_dump(),
            "company": interview.company,
            "role": interview.role
        })
        
        # Update interview with feedback
        interview.overall_score = feedback["overall_score"]
        interview.overall_feedback = feedback["overall_feedback"]
        
        # Prepare question evaluations
        question_evaluations = []
        for q in interview.questions:
            question_evaluations.append({
                "question": q.question,
                "answer": q.answer,
                "score": q.score,
                "strengths": q.strengths,
                "weaknesses": q.weaknesses
            })
        
        return {
            "interview_id": interview_id,
            "overall_score": feedback["overall_score"],
            "overall_feedback": feedback["overall_feedback"],
            "question_evaluations": question_evaluations,
            "strengths": feedback["strengths"],
            "weaknesses": feedback["weaknesses"],
            "recommendations": feedback["recommendations"],
            "encouragement": feedback.get("encouragement", "Keep practicing! 💪")
        }

    def get_history(self, user_id: str) -> Dict[str, Any]:
        """Get interview history for a user."""
        user_interviews = [
            interview for interview in self.interviews.values()
            if interview.user_id == user_id
        ]
        
        # Sort by created_at descending
        user_interviews.sort(key=lambda x: x.created_at, reverse=True)
        
        # Calculate average score
        completed_interviews = [i for i in user_interviews if i.overall_score is not None]
        average_score = None
        if completed_interviews:
            average_score = sum(i.overall_score for i in completed_interviews) / len(completed_interviews)
        
        # Prepare interview data
        interviews_data = []
        for interview in user_interviews:
            interviews_data.append({
                "id": interview.id,
                "company": interview.company,
                "role": interview.role,
                "status": interview.status,
                "overall_score": interview.overall_score,
                "question_count": len(interview.questions),
                "created_at": interview.created_at.isoformat(),
                "completed_at": interview.completed_at.isoformat() if interview.completed_at else None
            })
        
        return {
            "interviews": interviews_data,
            "total_interviews": len(user_interviews),
            "average_score": round(average_score, 1) if average_score else None
        }

    def get_available_companies(self) -> Dict[str, Any]:
        """Get list of available companies and roles."""
        companies = [
            # Global MNCs
            {"name": "Google", "roles": ["Software Engineer (L3)", "Software Engineer (L4)", "Frontend Engineer", "Backend Engineer", "Data Scientist", "Machine Learning Engineer", "Product Manager", "DevOps Engineer"]},
            {"name": "Microsoft", "roles": ["SDE I", "SDE II", "Senior SDE", "Data Engineer", "Cloud Solutions Architect", "Program Manager", "Security Engineer"]},
            {"name": "Amazon", "roles": ["SDE I", "SDE II", "SDE III", "Frontend Engineer", "Data Engineer", "Applied Scientist", "Technical Program Manager"]},
            {"name": "Meta", "roles": ["Enterprise Engineer", "Frontend Engineer", "Backend Engineer", "Data Scientist", "Production Engineer", "Product Designer"]},
            {"name": "Apple", "roles": ["Software Engineer", "iOS Developer", "Hardware Engineer", "Machine Learning Engineer", "Engineering Project Manager"]},
            {"name": "Netflix", "roles": ["Senior Software Engineer", "UI Engineer", "Data Engineer", "Systems Engineer", "Security Engineer"]},
            {"name": "Uber", "roles": ["Software Engineer I", "Software Engineer II", "Senior Software Engineer", "Data Scientist", "Machine Learning Engineer", "Product Manager"]},
            {"name": "Airbnb", "roles": ["Software Engineer", "Frontend Engineer", "Data Scientist", "Experience Designer", "Product Manager"]},
            
            # Indian Tech Giants (Service & Product)
            {"name": "TCS", "roles": ["Software Engineer", "Digital Cadre", "System Engineer", "Data Analyst", "Cloud Engineer"]},
            {"name": "Infosys", "roles": ["System Engineer", "Specialist Programmer", "Power Programmer", "Technology Analyst"]},
            {"name": "Wipro", "roles": ["Project Engineer", "Turbo Engineer", "Data Scientist", "Cybersecurity Analyst"]},
            {"name": "HCL", "roles": ["Software Engineer", "Senior Developer", "Lead Engineer", "Network Engineer"]},
            {"name": "Tech Mahindra", "roles": ["Software Engineer", "System Analyst", "Business Analyst"]},
            {"name": "Flipkart", "roles": ["SDE 1", "SDE 2", "SDE 3", "Frontend Engineer", "Backend Engineer", "Data Scientist", "Product Manager"]},
            {"name": "Swiggy", "roles": ["SDE 1", "SDE 2", "Frontend Engineer", "Backend Engineer", "Data Scientist", "Mobile Engineer (Android/iOS)"]},
            {"name": "Zomato", "roles": ["Software Engineer", "Backend Engineer", "Frontend Engineer", "Data Analyst", "Product Manager"]},
            {"name": "Cred", "roles": ["Backend Engineer", "iOS Engineer", "Android Engineer", "Data Engineer", "Product Designer"]},
            {"name": "Paytm", "roles": ["Software Engineer", "Backend Engineer", "Frontend Engineer", "QA Engineer", "Product Manager"]},
            {"name": "Razorpay", "roles": ["Software Engineer", "Backend Engineer", "Frontend Engineer", "Data Scientist", "Security Engineer"]},
            {"name": "Zepto", "roles": ["SDE 1", "SDE 2", "Data Analyst", "Product Manager", "Supply Chain Analyst"]},
            {"name": "Ola", "roles": ["SDE 1", "SDE 2", "Data Scientist", "Backend Engineer"]},
            {"name": "OYO", "roles": ["Software Engineer", "Backend Engineer", "Frontend Engineer", "Data Analyst"]},
            {"name": "Reliance Jio", "roles": ["Software Engineer", "Network Engineer", "Data Scientist", "Cloud Engineer"]},
            {"name": "Atlassian (India)", "roles": ["Software Engineer", "Frontend Engineer", "Backend Engineer", "Site Reliability Engineer"]},
            {"name": "Adobe (India)", "roles": ["Computer Scientist", "Software Development Engineer", "Machine Learning Engineer"]}
        ]
        
        return {"companies": companies}


# Shared in-memory interview store (persists across requests)
_interview_store: Dict[str, Interview] = {}
