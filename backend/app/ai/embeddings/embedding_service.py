from typing import List, Optional, Dict, Any
import re
import math
from collections import Counter

class EmbeddingService:
    """Simple keyword-based similarity service - no API key needed, works offline."""
    
    def __init__(self):
        self.client = True  # Always available (no API needed)

    def _tokenize(self, text: str) -> List[str]:
        """Simple tokenization: lowercase, split on non-alphanumeric, remove stopwords."""
        stopwords = {'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been',
                     'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
                     'would', 'could', 'should', 'may', 'might', 'can', 'shall',
                     'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from',
                     'as', 'into', 'through', 'during', 'before', 'after', 'and',
                     'but', 'or', 'nor', 'not', 'so', 'yet', 'both', 'either',
                     'neither', 'each', 'every', 'all', 'any', 'few', 'more',
                     'most', 'other', 'some', 'such', 'no', 'only', 'own', 'same',
                     'than', 'too', 'very', 'just', 'because', 'if', 'when', 'how',
                     'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those',
                     'it', 'its', 'you', 'your', 'we', 'our', 'they', 'their', 'he',
                     'she', 'him', 'her', 'his', 'my', 'me', 'i'}
        
        words = re.findall(r'[a-z0-9]+', text.lower())
        return [w for w in words if w not in stopwords and len(w) > 1]

    def get_embedding(self, text: str) -> Optional[List[str]]:
        """Return tokens as 'embedding' (bag of words)."""
        return self._tokenize(text)

    def get_embeddings(self, texts: List[str]) -> List[Optional[List[str]]]:
        """Get token-based embeddings for multiple texts."""
        return [self._tokenize(t) for t in texts]

    def cosine_similarity(self, tokens1: List[str], tokens2: List[str]) -> float:
        """Calculate cosine similarity between two token lists using TF."""
        if not tokens1 or not tokens2:
            return 0.0
        
        counter1 = Counter(tokens1)
        counter2 = Counter(tokens2)
        
        all_tokens = set(counter1.keys()) | set(counter2.keys())
        
        dot_product = sum(counter1.get(t, 0) * counter2.get(t, 0) for t in all_tokens)
        norm1 = math.sqrt(sum(v ** 2 for v in counter1.values()))
        norm2 = math.sqrt(sum(v ** 2 for v in counter2.values()))
        
        if norm1 == 0 or norm2 == 0:
            return 0.0
        
        return dot_product / (norm1 * norm2)
