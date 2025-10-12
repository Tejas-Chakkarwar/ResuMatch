import json
from typing import Dict, List, Any

# --- 1. THE SEPARATE, LONG-TERM KNOWLEDGE STORE ---
class ResumeKnowledgeBase:
    """
    A dedicated class for persistent, searchable, long-term knowledge.
    In production, this would use a database (e.g., ChromaDB, Postgres, Redis).
    """
    def __init__(self):
        # Initialize the internal store (simulating a DB table)
        # Key: Company Name, Value: List of successful resume summary objects
        self.store: Dict[str, List[Dict[str, Any]]] = {
            "GlobalTech": [
                {"summary": "MLOps expert, YOLOv11, 93% accuracy on ANPR, strong AWS/Docker/Kubernetes skills.", "score": 9.5},
            ]
        }

    def retrieve_success_examples(self, company_name: str) -> str:
        """Retrieves knowledge based on the company name."""
        examples = self.store.get(company_name.strip(), [])
        if not examples:
            return f"No high-score examples found for company: {company_name}."
        
        summaries = [f"Score {ex['score']}: {ex['summary']}" for ex in examples]
        return "Retrieved successful examples:\n" + "\n".join(summaries)

    def store_successful_resume(self, company_name: str, final_resume_summary: str, final_score: float) -> str:
        """Stores a new high-scoring piece of knowledge."""
        company = company_name.strip()
        if company not in self.store:
            self.store[company] = []
            
        self.store[company].append({
            "summary": final_resume_summary,
            "score": final_score
        })
        
        return f"Successfully stored new high-score resume for {company} (Score: {final_score})."

# --- Instantiate the store once globally ---
# This is your agent's long-term memory that exists outside the graph state.
RESUME_STORE = ResumeKnowledgeBase()