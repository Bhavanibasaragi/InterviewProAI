import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from gemini_service import generate_interview_questions, get_answer_feedback, get_career_advice
from resume_parser import extract_text_from_pdf, generate_resume_questions

load_dotenv()

app = Flask(__name__)
CORS(app)

@app.route('/api/generate-questions', methods=['POST'])
def handle_generate_questions():
    data = request.json
    role = data.get('role', 'Full Stack')
    difficulty = data.get('difficulty', 'Medium')
    count = data.get('count', 5)
    
    questions = generate_interview_questions(role, difficulty, count)
    return jsonify(questions)

@app.route('/api/feedback', methods=['POST'])
def handle_feedback():
    data = request.json
    question = data.get('question')
    ideal = data.get('ideal')
    user_answer = data.get('answer_text')
    
    feedback = get_answer_feedback(question, ideal, user_answer)
    return jsonify(feedback)

@app.route('/api/analyze-resume', methods=['POST'])
def handle_analyze_resume():
    if 'resume' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    file = request.files['resume']
    text = extract_text_from_pdf(file)
    
    if text:
        questions = generate_resume_questions(text)
        return jsonify({
            "text": text[:500] + "...", # Return a snippet for confirmation
            "questions": questions
        })
    return jsonify({"error": "Failed to parse resume"}), 500

@app.route('/api/coach', methods=['POST'])
def handle_coach():
    data = request.json
    query = data.get('query')
    context = data.get('context', "Seeking career guidance.")
    
    advice = get_career_advice(query, context)
    return jsonify({"advice": advice})

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({"status": "InterviewPro AI Backend is Running!"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
