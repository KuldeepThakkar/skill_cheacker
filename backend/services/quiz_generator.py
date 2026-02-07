import random

class QuizGenerator:
    def __init__(self):
        # Mock Question Bank
        self.question_bank = {
            "Python": [
                {"q": "What is a decorator?", "options": ["A function that takes another function", "A class method", "A variable", "None"], "a": 0},
                {"q": "What is the difference between list and tuple?", "options": ["Mutable vs Immutable", "Size limit", "Type of elements", "None"], "a": 0},
            ],
            "JavaScript": [
                {"q": "What is closure?", "options": ["Function with preserved data", "A loop", "A variable", "None"], "a": 0},
                {"q": "Difference between let and var?", "options": ["Scope", "Data capitalization", "Type", "None"], "a": 0},
            ],
            "React": [
                {"q": "What is useEffect used for?", "options": ["Side effects", "State management", "Routing", "Styling"], "a": 0},
                {"q": "What are props?", "options": ["Arguments passed to components", "Internal state", "Global variables", "None"], "a": 0},
            ],
            "General Aptitude": [
                {"q": "What comes next in sequence: 2, 4, 8, 16...?", "options": ["32", "24", "64", "20"], "a": 0},
            ]
        }

    def generate(self, skills: list[str]):
        selected_questions = []
        
        for skill in skills:
            if skill in self.question_bank:
                # Add random questions from the skill
                questions = self.question_bank[skill]
                # Add skill tag to each question
                for q in questions:
                    q_with_meta = q.copy()
                    q_with_meta["skill"] = skill
                    selected_questions.append(q_with_meta)
        
        # Fallback if no specific questions
        if not selected_questions:
             for q in self.question_bank["General Aptitude"]:
                q_with_meta = q.copy()
                q_with_meta["skill"] = "General Aptitude"
                selected_questions.append(q_with_meta)
                
        # Randomize and select up to 10
        random.shuffle(selected_questions)
        return selected_questions[:10]

def generate_quiz(skills: list[str]):
    generator = QuizGenerator()
    return generator.generate(skills)
