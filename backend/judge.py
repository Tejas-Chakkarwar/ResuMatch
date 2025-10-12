import google.generativeai as genai
from typing import Literal
from dataclasses import dataclass, asdict
import json
from datetime import datetime
from pathlib import Path
import weave


@dataclass
class JudgeDecision:
    """Stores the judge's decision"""
    decision: Literal["YES", "NO"]
    company: str
    job_category: str
    timestamp: str = ""
    confidence: float = 0.0  # Confidence from consensus voting (0.0 to 1.0)
    technical_score: int = 0  # Score out of 5
    culture_score: int = 0  # Score out of 5
    growth_score: int = 0  # Score out of 5
    job_match_score: int = 0  # Score out of 5
    total_score: int = 0  # Total score out of 20
    
    def __post_init__(self):
        """Set timestamp if not provided"""
        if not self.timestamp:
            self.timestamp = datetime.now().isoformat()


class ResumeJudge:
    """
    Acts as a company-specific recruiter to evaluate resumes.
    Uses LLM's knowledge of company culture and hiring practices.
    Integrated with Weave for comprehensive tracking and monitoring.
    """
    
    def __init__(self, api_key: str, log_dir: str = "judge_logs", strictness: str = "normal",
                 weave_project: str = "resume-judge"):
        """
        Initialize the Judge agent with Gemini API and Weave tracking.
        
        Args:
            api_key: Your Google Gemini API key
            log_dir: Directory to store decision logs (default: "judge_logs")
            strictness: How strict the judge should be
                       - "lenient": Accept ~30-40% (easier to pass)
                       - "normal": Accept ~20-30% (balanced)
                       - "strict": Accept ~10-15% (selective, default)
                       - "very_strict": Accept ~5-10% (extremely selective)
            weave_project: Weave project name for tracking (default: "resume-judge")
        """
        genai.configure(api_key=api_key)
        
        # Initialize Weave tracking
        self.weave_client = weave.init(weave_project)
        print(f"✓ Weave tracking initialized for project: {weave_project}")
        print(f"  View traces at: https://wandb.ai/<your-username>/{weave_project}/weave")
        
        # Validate strictness level
        valid_levels = ["lenient", "normal", "strict", "very_strict"]
        if strictness not in valid_levels:
            print(f"Warning: Invalid strictness '{strictness}'. Using 'strict'.")
            strictness = "strict"
        
        self.strictness = strictness
        
        # Use temperature=0.1 for consistency and deterministic responses
        generation_config = {
            "temperature": 0.1,  # Low temperature for consistency
            "top_p": 0.95,
            "top_k": 40,
        }
        
        self.model = genai.GenerativeModel(
            'gemini-2.5-flash',
            generation_config=generation_config
        )
        
        # Setup logging directory
        self.log_dir = Path(log_dir)
        self.log_dir.mkdir(exist_ok=True)
        
        # Log files
        self.decisions_log = self.log_dir / "decisions.jsonl"
        self.accepted_log = self.log_dir / "accepted_resumes.jsonl"
        self.rejected_log = self.log_dir / "rejected_resumes.jsonl"
        self.company_stats_file = self.log_dir / "company_statistics.json"
        
        print(f"Judge initialized with '{strictness}' strictness level")
    
    @weave.op()
    def evaluate_resume(
        self, 
        resume_text: str, 
        job_description: str,
        use_consensus: bool = True,
        n_evaluations: int = 1
    ) -> dict:
        """
        Evaluate a resume based on the job description.
        Uses consensus voting for better accuracy by default.
        Tracked by Weave for complete visibility.
        
        Args:
            resume_text: The full resume content
            job_description: The job posting with company name and requirements
            use_consensus: Whether to use consensus voting (default: True)
            n_evaluations: Number of evaluations for consensus (default: 3)
            
        Returns:
            JudgeDecision with YES/NO decision and scores
        """
        
        if use_consensus and n_evaluations > 1:
            return self._evaluate_with_consensus(
                resume_text, 
                job_description, 
                n_evaluations
            )
        else:
            return self._evaluate_single(resume_text, job_description)
    
    @weave.op()
    def _evaluate_single(
        self,
        resume_text: str,
        job_description: str
    ) -> dict:
        """
        Single evaluation without consensus.
        Tracked by Weave.
        """
        # Extract company and job category from JD
        company, job_category = self._extract_job_info(job_description)
        
        # Create evaluation prompt
        prompt = self._create_judge_prompt(
            resume_text, 
            job_description,
            company,
            job_category
        )
        
        response = self.model.generate_content(prompt)
        decision = self._parse_response(response.text, company, job_category)
        decision.confidence = 1.0  # Single evaluation has no confidence metric
        
        # Log the decision
        self._log_decision(decision, resume_text, job_description)
        
        # Return as dict for Weave compatibility
        return asdict(decision)
    
    @weave.op()
    def _evaluate_with_consensus(
        self,
        resume_text: str,
        job_description: str,
        n_evaluations: int
    ) -> dict:
        """
        Evaluate resume multiple times and use consensus voting.
        More reliable than single evaluation.
        Tracked by Weave to monitor consensus patterns.
        
        Args:
            resume_text: The full resume content
            job_description: The job posting
            n_evaluations: Number of times to evaluate (default: 3, recommended: 3-5)
            
        Returns:
            JudgeDecision with consensus decision and confidence score
        """
        
        print(f"Running consensus evaluation ({n_evaluations} evaluations)...")
        
        # Extract company info once
        company, job_category = self._extract_job_info(job_description)
        
        decisions = []
        scores = {
            "technical": [],
            "culture": [],
            "growth": [],
            "job_match": [],
            "total": []
        }
        
        # Run multiple evaluations - each is tracked separately by Weave
        for i in range(n_evaluations):
            print(f"  Evaluation {i+1}/{n_evaluations}...", end=" ")
            
            # This inner evaluation is tracked by Weave
            decision_dict = self._single_consensus_evaluation(
                resume_text,
                job_description,
                company,
                job_category,
                evaluation_number=i+1
            )
            
            decisions.append(decision_dict['decision'])
            scores["technical"].append(decision_dict['technical_score'])
            scores["culture"].append(decision_dict['culture_score'])
            scores["growth"].append(decision_dict['growth_score'])
            scores["job_match"].append(decision_dict['job_match_score'])
            scores["total"].append(decision_dict['total_score'])
            
            print(f"{decision_dict['decision']} (score: {decision_dict['total_score']}/20)")
        
        # Count YES vs NO
        yes_count = sum(1 for d in decisions if d == "YES")
        no_count = n_evaluations - yes_count
        
        # Majority vote
        final_decision = "YES" if yes_count > no_count else "NO"
        confidence = max(yes_count, no_count) / n_evaluations
        
        # Average scores
        avg_technical = sum(scores["technical"]) / n_evaluations
        avg_culture = sum(scores["culture"]) / n_evaluations
        avg_growth = sum(scores["growth"]) / n_evaluations
        avg_job_match = sum(scores["job_match"]) / n_evaluations
        avg_total = sum(scores["total"]) / n_evaluations
        
        print(f"\nConsensus Result: {yes_count} YES, {no_count} NO")
        print(f"Final Decision: {final_decision} (Confidence: {confidence*100:.0f}%)")
        print(f"Average Score: {avg_total:.1f}/20")
        
        # Create final decision with consensus data
        final = JudgeDecision(
            decision=final_decision,
            company=company,
            job_category=job_category,
            confidence=confidence,
            technical_score=round(avg_technical),
            culture_score=round(avg_culture),
            growth_score=round(avg_growth),
            job_match_score=round(avg_job_match),
            total_score=round(avg_total)
        )
        
        # Log the decision
        self._log_decision(final, resume_text, job_description)
        
        # Return as dict for Weave compatibility
        return asdict(final)
    
    @weave.op()
    def _single_consensus_evaluation(
        self,
        resume_text: str,
        job_description: str,
        company: str,
        job_category: str,
        evaluation_number: int
    ) -> dict:
        """
        Single evaluation within consensus voting.
        Tracked separately by Weave to see individual evaluations.
        """
        prompt = self._create_judge_prompt(
            resume_text,
            job_description,
            company,
            job_category
        )
        
        response = self.model.generate_content(prompt)
        decision = self._parse_response(response.text, company, job_category)
        
        # Return as dict for Weave
        return asdict(decision)
    
    @weave.op()
    def _extract_job_info(self, job_description: str) -> tuple[str, str]:
        """
        Extract company name and job category from job description.
        Tracked by Weave.
        """
        
        extraction_prompt = f"""Extract the company name and job category from this job description.

JOB DESCRIPTION:
{job_description}

Return ONLY in this format (nothing else):
COMPANY: [company name]
CATEGORY: [job category like SDE, Product Manager, Data Analyst, etc.]

If you cannot find the company name, return "Unknown Company"
If you cannot find the category, return "Software Engineer" as default."""

        response = self.model.generate_content(extraction_prompt)
        text = response.text.strip()
        
        company = "Unknown Company"
        category = "Software Engineer"
        
        for line in text.split('\n'):
            if line.startswith('COMPANY:'):
                company = line.replace('COMPANY:', '').strip()
            elif line.startswith('CATEGORY:'):
                category = line.replace('CATEGORY:', '').strip()
        
        return company, category
    
    def _get_strictness_config(self) -> dict:
        """
        Get configuration based on strictness level.
        Returns score thresholds and guidance text.
        """
        
        configs = {
            "lenient": {
                "threshold": 13,  # 13/20 to pass (65%)
                "description": "moderately selective",
                "guidance": """
STRICTNESS LEVEL: LENIENT (Accept ~30-40%)
- You are moderately selective but open to potential
- Accept candidates who show promise even if not perfect
- Give benefit of doubt on early career candidates
- Focus on potential over current perfection"""
            },
            "normal": {
                "threshold": 15,  # 15/20 to pass (75%)
                "description": "balanced",
                "guidance": """
STRICTNESS LEVEL: NORMAL (Accept ~20-30%)
- You are balanced between selectivity and opportunity
- Accept candidates who meet most requirements well
- Standard bar for early career hiring
- Look for solid fundamentals and good fit"""
            },
            "strict": {
                "threshold": 17,  # 17/20 to pass (85%)
                "description": "highly selective",
                "guidance": """
STRICTNESS LEVEL: STRICT (Accept ~10-15%)
- You are highly selective due to large applicant pool
- Only accept candidates who clearly stand out
- Every criterion must be strong (4+ scores preferred)
- No major weaknesses tolerated
- Looking for top 10-15% of applicants
- Be critical and demanding in evaluation"""
            },
            "very_strict": {
                "threshold": 18,  # 18/20 to pass (90%)
                "description": "extremely selective",
                "guidance": """
STRICTNESS LEVEL: VERY STRICT (Accept ~5-10%)
- You are extremely selective - only the best get through
- Accept only exceptional candidates with multiple 5s
- Every area must be excellent or near-excellent
- Even small weaknesses are disqualifying
- Looking for top 5-10% of applicants
- Be extremely critical - when in doubt, reject"""
            }
        }
        
        return configs.get(self.strictness, configs["lenient"])
    
    @weave.op()
    def _create_judge_prompt(
        self, 
        resume_text: str,
        job_description: str,
        company: str,
        job_category: str
    ) -> str:
        """
        Creates intelligent company-specific evaluation prompt with scoring rubric.
        LLM uses its knowledge of company culture and hiring practices.
        Tracked by Weave to version prompts automatically.
        """
        
        strictness_config = self._get_strictness_config()
        threshold = strictness_config["threshold"]
        strictness_guidance = strictness_config["guidance"]
        
        prompt = f"""You are a senior recruiter at {company} with 10+ years of experience hiring for {job_category} roles.

You have deep knowledge of {company}'s:
- Company culture and core values
- Hiring philosophy and what they look for in candidates
- Leadership principles or cultural tenets (if any)
- Technical standards and expectations
- What makes someone successful at this company

You are evaluating an EARLY CAREER hire - someone with 0-3 years of experience.

{strictness_guidance}

COMPANY: {company}
POSITION: {job_category}

JOB DESCRIPTION:
{job_description}

RESUME:
{resume_text}

---

YOUR TASK:
Using your deep knowledge of {company}'s culture, values, and hiring practices, evaluate this candidate using a structured scoring rubric.

SCORING RUBRIC (1-5 scale for each criterion):

1. TECHNICAL SKILLS (1-5):
   5 = Exceptional - Exceeds all requirements significantly, standout technical skills
   4 = Strong - Meets all requirements well, solid technical background
   3 = Adequate - Meets most requirements, acceptable fundamentals
   2 = Weak - Meets some requirements, significant gaps
   1 = Insufficient - Does not meet technical requirements

2. CULTURE FIT (1-5):
   5 = Exceptional - Perfect alignment with {company}'s values and culture, would thrive
   4 = Strong - Clear alignment, good cultural fit
   3 = Adequate - Some alignment, reasonable fit
   2 = Weak - Questionable fit, misalignment in areas
   1 = Poor - Does not fit {company}'s culture

3. GROWTH POTENTIAL (1-5):
   5 = Exceptional - Outstanding trajectory, clear future leader potential
   4 = Strong - Good growth shown, solid learning ability
   3 = Adequate - Steady progress, some learning mindset
   2 = Weak - Limited growth shown, unclear potential
   1 = Insufficient - No growth trajectory evident

4. JOB MATCH (1-5):
   5 = Exceptional - Perfect match, exceeds role requirements
   4 = Strong - Matches all key requirements well
   3 = Adequate - Meets most requirements acceptably
   2 = Weak - Missing several key requirements
   1 = Poor - Does not match this role

EVALUATION PROCESS:

Step 1: Analyze each criterion carefully based on {company}'s specific expectations.
        Remember: You are being {strictness_config['description']} in your evaluation.

Step 2: Assign scores (1-5) for each criterion. 
        Be honest and critical - don't inflate scores.

Step 3: Calculate total score (sum of all 4 scores, max 20).

Step 4: Apply decision rule:
   - Total Score >= {threshold}: YES (Advance to interview)
   - Total Score < {threshold}: NO (Reject)

IMPORTANT EVALUATION GUIDELINES:
- You are evaluating for {company}, a highly competitive company with many applicants
- You are being {strictness_config['description']} - only top candidates should pass
- This is an early career role, but standards are still high
- A score of 3 is "just okay" - not impressive
- Most candidates should score in the 2-3 range per criterion
- Scores of 4-5 should be rare and only for truly strong areas
- When uncertain, be more critical rather than generous
- Consider: Would this person be in the top 10-15% of all applicants?

COMMON PITFALLS TO AVOID:
- Don't be generous with scores just because it's early career
- A decent resume is not the same as an outstanding resume
- Meeting basic requirements deserves a 3, not a 4
- Culture fit requires evidence, not assumptions

OUTPUT FORMAT:
You must respond in EXACTLY this format:

TECHNICAL_SKILLS: [score 1-5]
CULTURE_FIT: [score 1-5]
GROWTH_POTENTIAL: [score 1-5]
JOB_MATCH: [score 1-5]
TOTAL_SCORE: [sum of above, max 20]
DECISION: [YES or NO based on score >= {threshold}]

Example for a borderline candidate (REJECT):
TECHNICAL_SKILLS: 3
CULTURE_FIT: 3
GROWTH_POTENTIAL: 3
JOB_MATCH: 3
TOTAL_SCORE: 12
DECISION: NO

Example for a strong candidate (ACCEPT):
TECHNICAL_SKILLS: 5
CULTURE_FIT: 4
GROWTH_POTENTIAL: 4
JOB_MATCH: 4
TOTAL_SCORE: 17
DECISION: YES

Now evaluate this candidate with high standards:"""

        return prompt
    
    @weave.op()
    def _parse_response(
        self, 
        response_text: str, 
        company: str, 
        job_category: str
    ) -> JudgeDecision:
        """
        Parse the LLM response with scoring rubric into structured JudgeDecision.
        Tracked by Weave.
        """
        
        # Clean up the response
        response_text = response_text.strip()
        
        # Initialize scores
        technical_score = 0
        culture_score = 0
        growth_score = 0
        job_match_score = 0
        total_score = 0
        decision = "NO"
        
        # Parse each line
        for line in response_text.split('\n'):
            line = line.strip().upper()
            
            if line.startswith('TECHNICAL_SKILLS:') or line.startswith('TECHNICAL SKILLS:'):
                try:
                    technical_score = int(line.split(':')[1].strip())
                except:
                    pass
            
            elif line.startswith('CULTURE_FIT:') or line.startswith('CULTURE FIT:'):
                try:
                    culture_score = int(line.split(':')[1].strip())
                except:
                    pass
            
            elif line.startswith('GROWTH_POTENTIAL:') or line.startswith('GROWTH POTENTIAL:'):
                try:
                    growth_score = int(line.split(':')[1].strip())
                except:
                    pass
            
            elif line.startswith('JOB_MATCH:') or line.startswith('JOB MATCH:'):
                try:
                    job_match_score = int(line.split(':')[1].strip())
                except:
                    pass
            
            elif line.startswith('TOTAL_SCORE:') or line.startswith('TOTAL SCORE:'):
                try:
                    total_score = int(line.split(':')[1].strip())
                except:
                    pass
            
            elif line.startswith('DECISION:'):
                decision_text = line.split(':')[1].strip()
                if 'YES' in decision_text:
                    decision = "YES"
                elif 'NO' in decision_text:
                    decision = "NO"
        
        # Validate and recalculate if needed
        if total_score == 0:
            total_score = technical_score + culture_score + growth_score + job_match_score
        
        # Get threshold based on strictness
        strictness_config = self._get_strictness_config()
        threshold = strictness_config["threshold"]
        
        # Apply decision rule based on strictness threshold
        if decision not in ["YES", "NO"]:
            decision = "YES" if total_score >= threshold else "NO"
            print(f"Warning: Decision unclear, using score-based rule: {decision} (score: {total_score}/{threshold})")
        
        # Validate scores are in range
        if not (0 <= total_score <= 20):
            print(f"Warning: Invalid total score {total_score}, defaulting to NO")
            decision = "NO"
            total_score = 0
        
        return JudgeDecision(
            decision=decision,
            company=company,
            job_category=job_category,
            technical_score=technical_score,
            culture_score=culture_score,
            growth_score=growth_score,
            job_match_score=job_match_score,
            total_score=total_score
        )
    
    @weave.op()
    def _log_decision(
        self,
        decision: JudgeDecision,
        resume_text: str,
        job_description: str
    ):
        """
        Log the decision to multiple files for tracking and analysis.
        Creates separate logs for all decisions, accepted, and rejected.
        Also updates company statistics.
        Tracked by Weave.
        """
        
        # Create log record
        log_record = {
            "timestamp": decision.timestamp,
            "decision": decision.decision,
            "company": decision.company,
            "job_category": decision.job_category,
            "confidence": decision.confidence,
            "scores": {
                "technical": decision.technical_score,
                "culture": decision.culture_score,
                "growth": decision.growth_score,
                "job_match": decision.job_match_score,
                "total": decision.total_score
            },
            "resume_text": resume_text,
            "job_description": job_description
        }
        
        # Log to main decisions file (all decisions)
        with open(self.decisions_log, "a", encoding="utf-8") as f:
            f.write(json.dumps(log_record) + "\n")
        
        # Log to accepted or rejected file
        if decision.decision == "YES":
            with open(self.accepted_log, "a", encoding="utf-8") as f:
                f.write(json.dumps(log_record) + "\n")
        else:
            with open(self.rejected_log, "a", encoding="utf-8") as f:
                f.write(json.dumps(log_record) + "\n")
        
        # Update company statistics
        self._update_company_stats(decision)
    
    def _update_company_stats(self, decision: JudgeDecision):
        """
        Update statistics for each company and job category.
        Tracks acceptance rates over time.
        """
        
        # Load existing stats or create new
        if self.company_stats_file.exists():
            with open(self.company_stats_file, "r", encoding="utf-8") as f:
                stats = json.load(f)
        else:
            stats = {}
        
        # Initialize company entry if needed
        company = decision.company
        if company not in stats:
            stats[company] = {
                "total_evaluated": 0,
                "total_accepted": 0,
                "total_rejected": 0,
                "acceptance_rate": 0.0,
                "job_categories": {}
            }
        
        # Update company-level stats
        stats[company]["total_evaluated"] += 1
        if decision.decision == "YES":
            stats[company]["total_accepted"] += 1
        else:
            stats[company]["total_rejected"] += 1
        
        stats[company]["acceptance_rate"] = (
            stats[company]["total_accepted"] / stats[company]["total_evaluated"]
        )
        
        # Update job category stats within company
        category = decision.job_category
        if category not in stats[company]["job_categories"]:
            stats[company]["job_categories"][category] = {
                "total_evaluated": 0,
                "total_accepted": 0,
                "total_rejected": 0,
                "acceptance_rate": 0.0
            }
        
        stats[company]["job_categories"][category]["total_evaluated"] += 1
        if decision.decision == "YES":
            stats[company]["job_categories"][category]["total_accepted"] += 1
        else:
            stats[company]["job_categories"][category]["total_rejected"] += 1
        
        stats[company]["job_categories"][category]["acceptance_rate"] = (
            stats[company]["job_categories"][category]["total_accepted"] /
            stats[company]["job_categories"][category]["total_evaluated"]
        )
        
        # Save updated stats
        with open(self.company_stats_file, "w", encoding="utf-8") as f:
            json.dump(stats, f, indent=2)
    
    def get_statistics(self, company: str = None) -> dict:
        """
        Get statistics for all companies or a specific company.
        
        Args:
            company: Optional company name. If None, returns all stats.
            
        Returns:
            Dictionary with statistics
        """
        
        if not self.company_stats_file.exists():
            return {}
        
        with open(self.company_stats_file, "r", encoding="utf-8") as f:
            stats = json.load(f)
        
        if company:
            return stats.get(company, {})
        return stats
    
    def print_statistics(self, company: str = None):
        """
        Print formatted statistics to console.
        
        Args:
            company: Optional company name. If None, prints all companies.
        """
        
        stats = self.get_statistics(company)
        
        if not stats:
            print("No statistics available yet.")
            return
        
        if company:
            # Print single company stats
            print(f"\n{'='*60}")
            print(f"Statistics for {company}")
            print(f"{'='*60}")
            self._print_company_stats(company, stats)
        else:
            # Print all companies
            print(f"\n{'='*60}")
            print(f"Resume Judge Statistics - All Companies")
            print(f"{'='*60}")
            for comp_name, comp_stats in stats.items():
                self._print_company_stats(comp_name, comp_stats)
                print()
    
    def _print_company_stats(self, company_name: str, stats: dict):
        """Helper to print stats for a single company"""
        
        print(f"\nCompany: {company_name}")
        print(f"  Total Evaluated: {stats['total_evaluated']}")
        print(f"  Accepted: {stats['total_accepted']}")
        print(f"  Rejected: {stats['total_rejected']}")
        print(f"  Acceptance Rate: {stats['acceptance_rate']*100:.1f}%")
        
        if stats.get("job_categories"):
            print(f"\n  By Job Category:")
            for category, cat_stats in stats["job_categories"].items():
                print(f"    {category}:")
                print(f"      Evaluated: {cat_stats['total_evaluated']}")
                print(f"      Accepted: {cat_stats['total_accepted']}")
                print(f"      Acceptance Rate: {cat_stats['acceptance_rate']*100:.1f}%")
