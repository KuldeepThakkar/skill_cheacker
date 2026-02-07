import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    try:
        r = requests.get(f"{BASE_URL}/health")
        print(f"Health Check: {r.status_code} - {r.json()}")
    except Exception as e:
        print(f"Health Check Failed: {e}")

def test_analyze_cv():
    try:
        files = {'file': ('resume.txt', 'I am an expert in Python and React. I have 5 years of experience.')}
        r = requests.post(f"{BASE_URL}/api/analyze-cv", files=files)
        print(f"Analyze CV: {r.status_code} - {r.json()}")
    except Exception as e:
        print(f"Analyze CV Failed: {e}")

def test_generate_quiz():
    try:
        payload = {"skills": ["Python", "React"]}
        r = requests.post(f"{BASE_URL}/api/generate-quiz", json=payload)
        print(f"Generate Quiz: {r.status_code}")
        print(json.dumps(r.json(), indent=2))
    except Exception as e:
        print(f"Generate Quiz Failed: {e}")

if __name__ == "__main__":
    print("Testing Backend API...")
    test_health()
    test_analyze_cv()
    test_generate_quiz()
