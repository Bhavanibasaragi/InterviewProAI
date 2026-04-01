# InterviewPro AI 🚀

InterviewPro AI is a production-ready, AI-powered mock interview platform designed to help developers and professionals master their interview skills. It features real-time voice analysis, personalized feedback from Google Gemini, and a comprehensive performance dashboard.

## ✨ Features

- **🎯 10+ Career Roles**: From Frontend to DevOps and Cybersecurity.
- **🎙️ Voice-Enabled**: Practice with real-time Speech-to-Text and Text-to-Speech.
- **🧠 AI Evaluation**: Powered by Gemini 1.5 Flash for deep, human-like feedback.
- **📊 Analytics Dashboard**: Track your progress with interactive charts and XP leveling.
- **📄 Resume Parser**: Upload your PDF resume to generate tailored, experience-based questions.
- **🤖 AI Career Coach**: A dedicated chat assistant for career growth strategies.
- **📱 PWA Support**: Install it on your device and practice offline.

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript, Tailwind CSS (CDN), Chart.js, AOS, jsPDF.
- **Backend**: Python Flask, `google-generativeai` (Gemini API).
- **Database/Auth**: Firebase Authentication & Firestore.

## 🚀 Setup Instructions

### 1. Backend Setup
1. Navigate to the `backend/` directory.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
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

## 🔐 Security & Optimization
- **Data Isolation**: Firebase rules ensure users only access their own session data.
- **Performance**: CDN-based libraries and lazy-loaded modules for fast initial paint.
- **Design**: Premium glassmorphism and animated gradients for a modern SaaS feel.

## 📜 License
Open-source under the MIT License.
