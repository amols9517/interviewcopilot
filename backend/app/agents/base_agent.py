from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import os
import json
import re

class BaseAgent(ABC):
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY", "")
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        self.client = None
        if self.api_key and self.api_key != "your_groq_api_key_here":
            try:
                from groq import Groq
                self.client = Groq(api_key=self.api_key)
            except Exception as e:
                print(f"Warning: Could not initialize Groq client: {e}")

    @abstractmethod
    def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute the agent's task with the given input data."""
        pass

    def _call_llm(self, system_prompt: str, user_prompt: str, 
                   temperature: float = 0.7) -> Optional[str]:
        """Call the LLM with the given prompts using Groq (free)."""
        if not self.client:
            return self._mock_response(system_prompt, user_prompt)
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=temperature,
                max_tokens=2048
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"Error calling Groq LLM: {e}")
            return self._mock_response(system_prompt, user_prompt)

    def _extract_json(self, text: str) -> Optional[Dict[str, Any]]:
        """Extract JSON from LLM response text, handling markdown code blocks."""
        if not text:
            return None
        
        # Try direct JSON parse first
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            pass
        
        # Try to extract JSON from markdown code blocks
        patterns = [
            r'```json\s*([\s\S]*?)\s*```',
            r'```\s*([\s\S]*?)\s*```',
            r'\{[\s\S]*\}'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, text)
            if match:
                try:
                    json_str = match.group(1) if '```' in pattern else match.group(0)
                    return json.loads(json_str)
                except (json.JSONDecodeError, IndexError):
                    continue
        
        return None

    def _mock_response(self, system_prompt: str, user_prompt: str) -> str:
        """Mock response when Groq API key is not configured."""
        return "Mock response - Groq API key not configured"
