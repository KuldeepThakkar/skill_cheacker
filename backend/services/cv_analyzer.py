class CVAnalyzer:
    def analyze(self, text: str):
        # Simulated AI Analysis
        # In a real scenario, this would use spaCy or a LLM to extract entities.
        
        text_lower = text.lower()
        skills = []
        
        # Simple keyword matching for demo purposes
        keywords = {
            "python": "Python",
            "javascript": "JavaScript",
            "react": "React",
            "node": "Node.js",
            "sql": "SQL",
            "aws": "AWS",
            "docker": "Docker",
            "design": "UI/UX Design",
            "management": "Project Management"
        }
        
        for key, value in keywords.items():
            if key in text_lower:
                skills.append(value)
                
        if not skills:
            skills = ["General Aptitude"]

        return {
            "skills": skills,
            "experience_level": "Intermediate", # logic to detect years of exp could go here
            "summary": f"Detected {len(skills)} key skills from the CV."
        }

def analyze_cv(text: str):
    analyzer = CVAnalyzer()
    return analyzer.analyze(text)
