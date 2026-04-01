/**
 * Main Application Logic - InterviewPro AI
 * Orchestrates Routing, Session Management, and API Integration
 */

import { auth } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import { getUserProfile, getRecentSessions, saveInterviewSession, getUserAnalytics } from './db.js';
import { voiceService } from './voice.js';
import { renderDashboard, renderInterviewMode, renderReport, renderCoach, showLoader } from './ui.js';
let scoreChartInstance = null;
// Configuration
const API_BASE_URL = 'http://127.0.0.1:5000/api';
// Global State
let currentState = {
    user: null,
    profile: null,
    session: {
        role: '',
        difficulty: '',
        questions: [],
        currentIndex: 0,
        startTime: null,
        answers: [],
        voiceStats: []
    }
};

/**
 * Hash-based Router
 */
const handleRoute = async () => {
    const hash = window.location.hash || '#landing';
    console.log("Routing to:", hash);

    if (!currentState.user && hash !== '#landing') {
        window.location.hash = '#landing';
        return;
    }

    switch (hash) {
        case '#landing':
            // Landing is static in HTML
            break;
        case '#dashboard':
            await initDashboard();
            break;
        case '#interview':
            // Logic handled by start session trigger
            break;
        case '#report':
            // Logic handled by session end
            break;
        case '#coach':
            renderCoach();
            initCoachListeners();
            break;
    }
};

/**
 * Dashboard Initialization
 */
const initDashboard = async () => {
    showLoader(true);
    console.log("Dashboard loaded");
    const profile = await getUserProfile();
    const recent = await getRecentSessions(5);
    currentState.profile = profile;

    renderDashboard(profile, recent);

    // Init Chart.js
    const analytics = await getUserAnalytics();
    if (analytics) {
        const ctx = document.getElementById("scoreChart");

        if (scoreChartInstance) {
            scoreChartInstance.destroy();  // 🔥 important fix
        }

        scoreChartInstance = new Chart(ctx, {
            type: "line",
            data: {
                labels: analytics.labels,
                datasets: [{
                    label: "Score",
                    data: analytics.scoreTrend
                }]
            }
        });
    }

    // Role Selector Logic
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('ring-2', 'ring-primary', 'border-primary'));
            btn.classList.add('ring-2', 'ring-primary', 'border-primary');
            currentState.session.role = btn.dataset.role;
        });
    });

    const startBtn = document.getElementById('btn-start-interview');

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            console.log("Start button clicked");
            startNewSession();
        });
    } else {
        console.error("Start button not found!");
    }
    // Resume Upload Trigger
    document.getElementById('resume-upload').addEventListener('change', handleResumeUpload);

    showLoader(false);
};

/**
 * Session Management
 */
const startNewSession = async () => {
    console.log("API calling...");   // 👈 ADD THIS LINE
    const role = currentState.session.role;
    if (!role) return alert("Please select a role first!");

    const difficulty = document.getElementById('select-difficulty').value;
    const count = parseInt(document.getElementById('select-count').value);

    showLoader(true);
    try {
        const response = await fetch(`${API_BASE_URL}/generate-questions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role, difficulty, count })
        });
        const questions = await response.json();

        if (questions.length > 0) {
            currentState.session = {
                role,
                difficulty,
                questions,
                currentIndex: 0,
                startTime: Date.now(),
                answers: [],
                voiceStats: []
            };
            window.location.hash = '#interview';
            showQuestion();
        } else {
            alert("Failed to generate questions. Is the backend running?");
        }
    } catch (err) {
        console.error(err);
        alert("Network error connecting to backend.");
    }
    showLoader(false);
};

const showQuestion = () => {
    const session = currentState.session;
    const q = session.questions[session.currentIndex];

    renderInterviewMode(session.role, session.currentIndex + 1, session.questions.length, q.q);

    // Auto-speak question
    voiceService.speak(q.q);

    // Timer Logic
    let seconds = 0;
    const timerEl = document.getElementById('interview-timer');
    const timerInterval = setInterval(() => {
        seconds++;
        const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
        const secs = String(seconds % 60).padStart(2, '0');
        if (timerEl) timerEl.textContent = `${mins}:${secs}`;
    }, 1000);

    // Mic Toggle
    const micBtn = document.getElementById('btn-toggle-mic');
    micBtn.addEventListener('click', () => {
        if (voiceService.isRecording) {
            voiceService.stopRecording();
            micBtn.classList.remove('bg-red-500', 'animate-pulse');
            micBtn.classList.add('bg-primary');
        } else {
            voiceService.startRecording();
            micBtn.classList.add('bg-red-500', 'animate-pulse');
        }
    });

    // Voice Transcript Listener
    window.addEventListener('voice-transcript', (e) => {
        const textarea = document.getElementById('answer-transcript');
        if (textarea) textarea.value = e.detail.final + e.detail.interim;
    });

    // Next Question Logic
    document.getElementById('btn-next-q').addEventListener('click', async () => {
        clearInterval(timerInterval);
        const answer = document.getElementById('answer-transcript').value;
        const voiceAnalysis = voiceService.analyzeVoice(answer, seconds);

        session.answers.push(answer);
        session.voiceStats.push(voiceAnalysis);

        if (session.currentIndex < session.questions.length - 1) {
            session.currentIndex++;
            showQuestion();
        } else {
            finishSession();
        }
    });

    // Replay Logic
    document.getElementById('btn-replay-audio').addEventListener('click', () => voiceService.speak(q.q));
};

const finishSession = async () => {
    const session = currentState.session;
    showLoader(true);

    // 1. Get Comprehensive Feedback from Backend
    const totalAnswers = session.answers.map((ans, i) => ({
        question: session.questions[i].q,
        ideal: session.questions[i].ideal,
        answer_text: ans
    }));

    // Mocking batch evaluation for speed (Real app would iterate or aggregate)
    try {
        const response = await fetch(`${API_BASE_URL}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(totalAnswers[0]) // Evaluating first for now, can be expanded
        });
        const feedback = await response.json();

        // 2. Aggregate Stats
        const avgVoiceScore = session.voiceStats.reduce((acc, curr) => acc + curr.score, 0) / session.voiceStats.length;
        const finalScore = Math.round((feedback.score * 7) + (avgVoiceScore * 0.3)); // 70-30 weighting

        const reportData = {
            role: session.role,
            difficulty: session.difficulty,
            score: finalScore,
            strengths: feedback.strengths,
            weaknesses: feedback.weaknesses,
            tips: feedback.tips,
            voice_stats: {
                wpm: Math.round(session.voiceStats.reduce((acc, curr) => acc + curr.wpm, 0) / session.voiceStats.length),
                confidence: session.voiceStats[0].confidence // Simplified
            }
        };

        // 3. Save to DB
        await saveInterviewSession(reportData);

        // 4. Render Report
        window.location.hash = '#report';
        renderReport(reportData);
        initReportListeners(reportData);

    } catch (err) {
        console.error(err);
        alert("Finished session but failed to gather AI analysis.");
    }
    showLoader(false);
};

const initReportListeners = (data) => {
    document.getElementById('btn-back-dashboard').addEventListener('click', () => window.location.hash = '#dashboard');
    document.getElementById('btn-export-pdf').addEventListener('click', () => {
        const doc = new jspdf.jsPDF();
        doc.setFontSize(22);
        doc.text("InterviewPro AI Report", 20, 20);
        doc.setFontSize(14);
        doc.text(`Role: ${data.role}`, 20, 35);
        doc.text(`Score: ${data.score}%`, 20, 45);
        doc.text(`Difficulty: ${data.difficulty}`, 20, 55);
        doc.text("Strengths:", 20, 70);
        data.strengths.forEach((s, i) => doc.text(`- ${s}`, 25, 80 + (i * 10)));
        doc.save(`${data.role}_report.pdf`);
    });
};

/**
 * Career Coach Logic
 */
const initCoachListeners = () => {
    const input = document.getElementById('coach-input');
    const sendBtn = document.getElementById('btn-coach-send');
    const chatWindow = document.getElementById('chat-window');

    const sendMessage = async () => {
        const text = input.value;
        if (!text) return;

        input.value = '';
        chatWindow.innerHTML += `
            <div class="bg-slate-100 dark:bg-slate-800 p-6 rounded-3xl rounded-tr-none self-end max-w-[80%] border border-slate-200 dark:border-slate-700 ml-auto">
                <p>${text}</p>
            </div>
        `;
        chatWindow.scrollTop = chatWindow.scrollHeight;

        try {
            const response = await fetch(`${API_BASE_URL}/coach`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: text, context: `Targeting ${currentState.session.role || 'Tech'} roles.` })
            });
            const data = await response.json();

            chatWindow.innerHTML += `
                <div class="bg-primary/5 p-6 rounded-3xl rounded-tl-none self-start max-w-[80%] border border-primary/10">
                    <p>${data.advice}</p>
                </div>
            `;
            chatWindow.scrollTop = chatWindow.scrollHeight;
        } catch (err) {
            console.error(err);
        }
    };

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => e.key === 'Enter' && sendMessage());
};

const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    showLoader(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
        const response = await fetch(`${API_BASE_URL}/analyze-resume`, {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        if (data.questions) {
            currentState.session = {
                role: 'Resume-Based',
                difficulty: 'Tailored',
                questions: data.questions,
                currentIndex: 0,
                startTime: Date.now(),
                answers: [],
                voiceStats: []
            };
            window.location.hash = '#interview';
            showQuestion();
        }
    } catch (err) {
        alert("Failed to parse resume.");
    }
    showLoader(false);
};

// Initial state listener
onAuthStateChanged(auth, (user) => {
    currentState.user = user;
    handleRoute();
});

window.addEventListener('hashchange', handleRoute);
document.addEventListener('DOMContentLoaded', handleRoute);
document.getElementById('theme-toggle').addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
});
