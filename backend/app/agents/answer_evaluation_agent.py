from typing import Dict, Any
from app.agents.base_agent import BaseAgent

class AnswerEvaluationAgent(BaseAgent):
    def __init__(self):
        super().__init__()

    def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Evaluate a user's answer to an interview question."""
        question = input_data.get("question", "")
        answer = input_data.get("answer", "")
        question_type = input_data.get("question_type", "dsa")
        company = input_data.get("company", "General")
        role = input_data.get("role", "Software Engineer")

        return self._evaluate_answer(question, answer, question_type, company, role)

    def _evaluate_answer(self, question: str, answer: str, question_type: str,
                        company: str, role: str) -> Dict[str, Any]:
        """Evaluate the answer using LLM."""
        system_prompt = f"""You are an expert technical interviewer at {company}. 
Your task is to evaluate a candidate's answer to a {question_type} interview question for a {role} position.

You MUST respond ONLY with a valid JSON object, no other text.
Be constructive, specific, and helpful."""

        user_prompt = f"""Question: {question}

Candidate's Answer: {answer}

Evaluate this answer and respond with ONLY this JSON format, no other text:
{{"score": <number 0-10>, "strengths": ["strength 1", "strength 2"], "weaknesses": ["weakness 1", "weakness 2"], "improved_answer": "improved version of the answer", "feedback": "detailed feedback"}}"""

        response = self._call_llm(system_prompt, user_prompt, temperature=0.5)
        
        if response:
            parsed = self._extract_json(response)
            if parsed and "score" in parsed:
                # Ensure score is within bounds
                parsed["score"] = max(0, min(10, float(parsed["score"])))
                # Ensure all required fields exist
                parsed.setdefault("strengths", [])
                parsed.setdefault("weaknesses", [])
                parsed.setdefault("improved_answer", answer)
                parsed.setdefault("feedback", "")
                return parsed
        
        return self._evaluate_fallback(answer)

    def _evaluate_fallback(self, answer: str) -> Dict[str, Any]:
        """Fallback evaluation when LLM is not available."""
        answer_length = len(answer)
        
        if answer_length < 50:
            score = 3.0
            strengths = []
            weaknesses = ["Answer is too brief", "Lacks detail and explanation"]
            feedback = "Your answer is too short. Try to provide more detail and explain your thought process."
        elif answer_length < 150:
            score = 5.0
            strengths = ["Provided a basic answer"]
            weaknesses = ["Could use more detail", "Missing examples or explanations"]
            feedback = "Good start, but try to elaborate more on your answer with specific examples."
        elif answer_length < 300:
            score = 6.5
            strengths = ["Provided a reasonably detailed answer", "Shows understanding of the topic"]
            weaknesses = ["Could be more structured", "Consider adding specific examples"]
            feedback = "Decent answer with fair detail. Structure it better and add concrete examples for a higher score."
        else:
            score = 7.5
            strengths = ["Provided a detailed and thorough answer", "Good explanation with depth"]
            weaknesses = ["Could be more concise in places", "Consider adding more specific examples"]
            feedback = "Good answer with solid detail. Try to structure it more clearly and be concise."

        return {
            "score": score,
            "strengths": strengths,
            "weaknesses": weaknesses,
            "improved_answer": answer + " [Tip: Structure your answer with clear points and add specific examples.]",
            "feedback": feedback
        }
