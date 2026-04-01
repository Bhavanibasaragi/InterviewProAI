import PyPDF2
import json
from gemini_service import client   # ✅ IMPORTANT IMPORT


def extract_text_from_pdf(pdf_file):
    """Extract text from PDF"""
    try:
        reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        print("Error extracting text:", e)
        return None


def generate_resume_questions(resume_text, count=5):
    """Generate questions from resume"""

    prompt = f"""
    Resume: {resume_text}

    Generate {count} interview questions based on resume.

    Return JSON:
    [{{"q":"", "ideal":"", "key_points":[]}}]
    """

    try:
        response = client.models.generate_content(
            model="gemini-1.5-flash",
            contents=prompt
        )

        text = response.text.replace("```json", "").replace("```", "").strip()
        return json.loads(text)

    except Exception as e:
        print("Error generating resume questions:", e)
        return []