import json
import re
from typing import Dict, Any, List
from .base_agent import BaseAgent
from app.models.interview import QuestionType

class QuestionGeneratorAgent(BaseAgent):
    """
    Agent responsible for acting as the interviewer, generating the next question.
    It takes the conversation history into account and decides if the interview
    should continue or wrap up based on the candidate's performance.
    """
    
    def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Legacy compatibility wrapper."""
        return self.generate_question(**input_data)
        
    def generate_question(self, company: str, role: str, difficulty: str, q_type: str, context: str = "", history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        """
        Generate an interview question.
        """
        if history is None:
            history = []
            
        history_text = "No history yet. This is the first question."
        if history:
            formatted_history = []
            for item in history:
                formatted_history.append(f"AI Interviewer asked: {item.get('question')}")
                formatted_history.append(f"Candidate answered: {item.get('answer')}")
                formatted_history.append(f"AI Score: {item.get('score')}/10")
            history_text = "\n\n".join(formatted_history)
            
        system_prompt = f"""You are an expert technical interviewer at {company}.
You are interviewing a candidate for the {role} position. The difficulty level is {difficulty}.
The current phase of the interview focuses on: {q_type}.

You have a vast internal knowledge base of real interview questions asked at top tech companies.
The context below MAY contain some examples, but YOU MUST PRIORITIZE your own knowledge of ACTUAL questions asked at {company} for the {role} role.
Context examples:
{context}

CONVERSATION HISTORY SO FAR:
{history_text}

YOUR TASK:
Act as the interviewer. Look at the conversation history. 
1. If this is the first question, you MUST search your internal knowledge base to ask a highly specific, REAL question that has historically been asked at {company} for the {role} position. Do NOT ask generic questions like "reverse a string" unless that is specifically known to be asked there. Instead, ask questions that fit the company's unique interview style (e.g. LeetCode Hard graphs for Google SDE, Location/Delivery system design for Swiggy, etc.).
2. If there is history, evaluate how many questions have been asked and how the candidate is doing.
3. If the candidate's previous answer was poor or lacked detail, ask a follow-up question digging deeper into their previous answer.
4. If the candidate answered perfectly, move on to a new topic, again drawing from your internal knowledge of REAL {company} questions for this {role}.
5. STRICT DURATION LIMIT: A real technical interview lasts 45 minutes and typically covers exactly 4 core questions. If the CONVERSATION HISTORY SO FAR shows that 4 or more questions have already been asked and answered, you MUST gracefully conclude the interview by setting is_complete to true. Do not ask a 5th question.

OUTPUT FORMAT:
Return a JSON object with the following structure exactly (and nothing else):
{{
    "question": "The actual question text you are asking the candidate.",
    "rationale": "Brief internal reasoning for why you chose this question/follow-up, or why you are ending the interview.",
    "is_complete": false // Set to true ONLY if you are concluding the interview.
}}"""
        
        user_prompt = "Generate the next question (or conclude the interview) formatted as a JSON object."
        
        try:
            response_text = self._call_llm(system_prompt, user_prompt)
            print(f"[Question Agent Response] {response_text}")
            
            # Use regex to find the JSON block in case the LLM wrapped it in markdown
            json_match = re.search(r'```json\s*(.*?)\s*```', response_text, re.DOTALL)
            if json_match:
                json_str = json_match.group(1)
            else:
                # Try finding just curly braces
                start_idx = response_text.find('{')
                end_idx = response_text.rfind('}')
                if start_idx != -1 and end_idx != -1:
                    json_str = response_text[start_idx:end_idx+1]
                else:
                    json_str = response_text
                    
            try:
                parsed = json.loads(json_str)
                # Ensure the required fields exist
                return {
                    "question": parsed.get("question", "Could you tell me about a challenging project?"),
                    "is_complete": parsed.get("is_complete", False)
                }
            except json.JSONDecodeError:
                print(f"[Error] Failed to parse JSON from generator agent. Raw: {response_text}")
                return self._get_fallback_question(q_type)
        except Exception as e:
            print(f"[Error] Exception in generator agent: {str(e)}")
            return self._get_fallback_question(q_type)
            
    def _get_fallback_question(self, q_type: str) -> Dict[str, Any]:
        """Provide a fallback question if the LLM fails."""
        fallbacks = {
            "dsa": "Can you implement a function to detect a cycle in a directed graph?",
            "behavioral": "Tell me about a time you disagreed with your manager.",
            "system_design": "How would you design a scalable URL shortener?",
            "company_specific": "Why do you want to join our company?"
        }
        
        # In fallback mode, we never conclude the interview to avoid getting stuck
        return {
            "question": fallbacks.get(q_type, "Could you elaborate on your experience?"),
            "is_complete": False
        }
