from typing import List, Dict, Any, Optional
from app.ai.embeddings.embedding_service import EmbeddingService
from app.models.interview import QuestionType

class QuestionRetriever:
    def __init__(self, embedding_service: EmbeddingService):
        self.embedding_service = embedding_service
        self.questions: List[Dict[str, Any]] = []

    def add_questions(self, questions: List[Dict[str, Any]]):
        """Add questions to the store with their token embeddings."""
        for q in questions:
            text = q.get("question", "") + " " + q.get("context", "")
            q["_tokens"] = self.embedding_service.get_embedding(text)
            self.questions.append(q)
        print(f"Loaded {len(questions)} questions into retriever (total: {len(self.questions)})")

    def retrieve(self, query: str, company: str, role: str, difficulty: str = "medium", 
                 question_type: Optional[QuestionType] = None, top_k: int = 5) -> List[Dict[str, Any]]:
        """Retrieve relevant questions using keyword similarity + filtering."""
        if not self.questions:
            return []

        # First filter by metadata
        filtered = self._filter_results(self.questions, company, role, difficulty, question_type)
        
        if not filtered:
            # Fallback: try without strict company/role filter
            filtered = [q for q in self.questions 
                       if not question_type or not q.get("type") or q["type"] == question_type]
        
        if not filtered:
            filtered = self.questions

        # Score by similarity
        query_tokens = self.embedding_service.get_embedding(query)
        scored = []
        for q in filtered:
            q_tokens = q.get("_tokens", [])
            score = self.embedding_service.cosine_similarity(query_tokens, q_tokens)
            scored.append((score, q))
        
        # Sort by score descending
        scored.sort(key=lambda x: x[0], reverse=True)
        
        results = []
        for score, q in scored[:top_k]:
            result = {k: v for k, v in q.items() if k != "_tokens"}
            result["similarity_score"] = score
            results.append(result)
        
        return results

    def _filter_results(self, questions: List[Dict[str, Any]], company: str, role: str,
                       difficulty: str, question_type: Optional[QuestionType]) -> List[Dict[str, Any]]:
        """Filter questions based on company, role, difficulty, and type."""
        filtered = []
        for q in questions:
            # Check company match (or if it's general)
            q_company = q.get("company", "general").lower()
            if q_company != "general" and q_company != company.lower():
                continue
            
            # Check role match (or if it's general)
            q_role = q.get("role", "general").lower()
            if q_role != "general" and q_role != role.lower():
                continue
            
            # Check difficulty match
            q_diff = q.get("difficulty", "all")
            if q_diff != "all" and q_diff != difficulty:
                continue
            
            # Check type match
            if question_type and q.get("type") and q["type"] != question_type:
                continue
            
            filtered.append(q)
        
        return filtered
