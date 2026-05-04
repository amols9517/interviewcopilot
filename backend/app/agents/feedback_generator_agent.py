from typing import Dict, Any, List
from app.agents.base_agent import BaseAgent

class FeedbackGeneratorAgent(BaseAgent):
    def __init__(self):
        super().__init__()

    def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate comprehensive feedback for an entire interview session."""
        interview_data = input_data.get("interview_data", {})
        company = input_data.get("company", "General")
        role = input_data.get("role", "Software Engineer")

        return self._generate_feedback(interview_data, company, role)

    def _generate_feedback(self, interview_data: Dict[str, Any], 
                          company: str, role: str) -> Dict[str, Any]:
        """Generate comprehensive feedback using LLM."""
        questions = interview_data.get("questions", [])
        
        if not questions:
            return self._generate_empty_feedback()

        # Calculate overall score
        scores = [q.get("score", 0) for q in questions if q.get("score") is not None]
        overall_score = sum(scores) / len(scores) if scores else 0.0

        # Collect all strengths and weaknesses
        all_strengths = []
        all_weaknesses = []
        
        for q in questions:
            all_strengths.extend(q.get("strengths", []))
            all_weaknesses.extend(q.get("weaknesses", []))

        # Remove duplicates while preserving order
        unique_strengths = list(dict.fromkeys(s for s in all_strengths))
        unique_weaknesses = list(dict.fromkeys(w for w in all_weaknesses))

        # Generate overall feedback
        system_prompt = f"""You are an expert technical interviewer and career coach at {company}.
Your task is to provide comprehensive feedback for a {role} interview session.
You MUST respond ONLY with a valid JSON object, no other text."""

        interview_summary = self._create_interview_summary(questions)

        strengths_str = "\n".join([f"- {s}" for s in unique_strengths]) if unique_strengths else "None"
        weaknesses_str = "\n".join([f"- {w}" for w in unique_weaknesses]) if unique_weaknesses else "None"

        user_prompt = f"""Interview Summary:
{interview_summary}

Overall Score: {overall_score:.1f}/10

Strengths identified:
{strengths_str}

Areas for improvement:
{weaknesses_str}

Respond with ONLY this JSON format, no other text:
{{"overall_feedback": "comprehensive feedback summary", "recommendations": ["recommendation 1", "recommendation 2"], "encouragement": "encouraging closing remarks"}}"""

        response = self._call_llm(system_prompt, user_prompt, temperature=0.7)
        
        if response:
            parsed = self._extract_json(response)
            if parsed:
                return {
                    "overall_score": round(overall_score, 1),
                    "overall_feedback": parsed.get("overall_feedback", ""),
                    "strengths": unique_strengths,
                    "weaknesses": unique_weaknesses,
                    "recommendations": parsed.get("recommendations", []),
                    "encouragement": parsed.get("encouragement", "")
                }
        
        return self._generate_fallback_feedback(overall_score, unique_strengths, unique_weaknesses)

    def _create_interview_summary(self, questions: List[Dict[str, Any]]) -> str:
        """Create a summary of the interview questions and answers."""
        summary = ""
        for i, q in enumerate(questions, 1):
            summary += f"\nQuestion {i}: {q.get('question', 'N/A')}\n"
            answer = q.get('answer', 'N/A') or 'N/A'
            summary += f"Answer: {answer[:200]}...\n"
            summary += f"Score: {q.get('score', 'N/A')}/10\n"
        return summary

    def _generate_fallback_feedback(self, overall_score: float, 
                                   strengths: List[str], 
                                   weaknesses: List[str]) -> Dict[str, Any]:
        """Generate fallback feedback when LLM is not available."""
        if overall_score >= 8:
            overall_feedback = "Excellent performance! You demonstrated strong technical knowledge and communication skills."
            recommendations = ["Continue practicing with more complex problems", "Focus on optimizing your solutions", "Try mock interviews with peers"]
        elif overall_score >= 6:
            overall_feedback = "Good performance with room for improvement. You have solid fundamentals but need more practice."
            recommendations = ["Practice more problems to build confidence", "Work on structuring your answers better", "Study system design patterns"]
        elif overall_score >= 4:
            overall_feedback = "Fair performance. You have basic understanding but need significant improvement in several areas."
            recommendations = ["Review fundamental concepts", "Practice explaining your thought process clearly", "Do more timed practice sessions"]
        else:
            overall_feedback = "Needs improvement. Focus on building strong fundamentals and practicing regularly."
            recommendations = ["Study core concepts thoroughly", "Practice with easier problems first", "Watch interview technique videos"]

        encouragement = "Keep practicing! Every interview is a learning opportunity. With consistent effort, you'll see significant improvement. 💪"

        return {
            "overall_score": round(overall_score, 1),
            "overall_feedback": overall_feedback,
            "strengths": strengths,
            "weaknesses": weaknesses,
            "recommendations": recommendations,
            "encouragement": encouragement
        }

    def _generate_empty_feedback(self) -> Dict[str, Any]:
        """Generate feedback for an empty interview."""
        return {
            "overall_score": 0.0,
            "overall_feedback": "No questions were answered in this interview session.",
            "strengths": [],
            "weaknesses": [],
            "recommendations": ["Complete an interview to receive feedback"],
            "encouragement": "Start an interview to begin your preparation journey! 🚀"
        }
