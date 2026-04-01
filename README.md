# 🚀 InterviewPro AI

InterviewPro AI is a production-ready, AI-powered mock interview platform designed to help developers and professionals master their interview skills. It features real-time voice analysis, personalized feedback from Google Gemini, and a comprehensive performance dashboard.

---

## ✨ Features

- 🎯 **10+ Career Roles**  
  Frontend, Backend, DSA, System Design, ML, DevOps, Cybersecurity, HR  

- 🎙️ **Voice-Enabled Interviews**  
  - Speech-to-Text (user answers)  
  - Text-to-Speech (AI questions)  

- 🧠 **AI Evaluation System**  
  Generates questions and provides feedback (with fallback support if API unavailable)  

- 📊 **Performance Dashboard**  
  - Score tracking  
  - XP & leveling system  
  - Interactive charts (Chart.js)  

- 📄 **Resume-Based Questions**  
  Upload PDF → get personalized questions  

- 🤖 **AI Career Coach**  
  Chat assistant for career advice and improvement strategies  

- 📱 **Progressive Web App (PWA)**  
  Installable and supports offline usage  

---

## 🛠️ Tech Stack

- **Frontend:**  
  HTML5, Tailwind CSS (CDN), Vanilla JavaScript, Chart.js, Web Speech API  

- **Backend:**  
  Python Flask, `google-generativeai` (Gemini API)  

- **Database & Auth:**  
  Firebase Authentication & Firestore  

---

## 🚀 Setup Instructions

### 🔹 1. Backend Setup

1. Navigate to the `backend/` directory  
2. Install dependencies:

```bash
pip install -r requirements.txt
3. Create a `.env` file in the `backend/` folder:
   ```env
   GEMINI_API_KEY=your_google_ai_key_here
   ```
4. Run the server:
   ```bash
   python app.py
   ```

### 2. Frontend & Firebase Setup
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password and Google).
3. Enable **Firestore Database**.
4. Copy your Web App Configuration into `js/firebase-config.js`.
5. Open `index.html` in your browser (use a local server like Live Server for full PWA and module support).

## 📂 Project Structure

```
InterviewProAI/
├── backend/
│   ├── app.py              # Flask Main API
│   ├── gemini_service.py   # AI Logic
│   ├── resume_parser.py    # PDF Parsing
│   └── requirements.txt    # Python Deps
├── css/
│   └── style.css           # Custom UI Styles
├── js/
│   ├── app.js              # State & Routing
│   ├── auth.js             # Firebase Auth
│   ├── db.js               # Firestore Ops
│   ├── ui.js               # View Rendering
│   ├── voice.js            # STT/TTS Service
│   └── firebase-config.js  # Firebase Init
├── index.html              # Main Shell
├── manifest.json           # PWA Manifest
└── sw.js                   # Service Worker
```

⚡ Key Highlights
- **Real-time voice-based interview simulation
- **AI + fallback hybrid system (works even without API)
- **Firebase-powered authentication and analytics
- **Modular frontend architecture


## 🔐 Security & Optimization
- **Data Isolation**: Firebase rules ensure users only access their own session data.
- **Performance**: CDN-based libraries and lazy-loaded modules for fast initial paint.
- **Design**: Premium glassmorphism and animated gradients for a modern SaaS feel.

## 📜 License
Open-source under the MIT License.
