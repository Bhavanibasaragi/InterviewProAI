import os
import json
from dotenv import load_dotenv
from google import genai

# Load API key
load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

MODEL = "gemini-2.0-flash"


# ===============================
# Generate Questions
# ===============================
def generate_interview_questions(role, difficulty, count):
    prompt = f"""
    Generate {count} {difficulty} interview questions for {role}.
    Return JSON:
    [{{"q":"", "ideal":"", "key_points":[]}}]
    """

    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=[{"role": "user", "parts": [{"text": prompt}]}]
        )

        text = response.text.replace("```json", "").replace("```", "").strip()
        return json.loads(text)

    except Exception as e:
        print("Error generating questions:", e)

        # ✅ FALLBACK (IMPORTANT)
        return [
            {
                "q": "What is Python?",
                "ideal": "Python is a high-level programming language.",
                "key_points": ["easy", "interpreted", "powerful"]
            },
            {
                "q": "Explain OOP",
                "ideal": "OOP is a programming paradigm using objects.",
                "key_points": ["class", "object", "inheritance"]
            }
        ]


# ===============================
# Feedback
# ===============================
def get_answer_feedback(question, ideal, user_answer):
    try:
        return {
            "score": 7,
            "feedback": "Good answer",
            "strengths": ["Clear explanation"],
            "weaknesses": ["Can improve depth"],
            "tips": ["Add examples"]
        }
    except Exception as e:
        print("Error feedback:", e)
        return {}


# ===============================
# Career Advice
# ===============================
def get_career_advice(query, context):
    try:
        return "Keep practicing and improve problem-solving skills."
    except Exception as e:
        print("Error advice:", e)
        return "Error"