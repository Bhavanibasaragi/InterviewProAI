/**
 * UI Service for InterviewPro AI
 * Handles Dynamic Component Rendering and View Management
 */

import { voiceService } from './voice.js';
console.log("🔥 NEW UI LOADED");
const appContainer = document.getElementById('app-container');

export const showLoader = (show) => {
    let loader = document.getElementById("loader");

    if (!loader) {
        console.log("🔥 creating loader");

        loader = document.createElement("div");
        loader.id = "loader";
        loader.className = "hidden fixed inset-0 bg-black/50 flex items-center justify-center z-50";

        loader.innerHTML = `
            <div class="bg-white p-6 rounded-lg shadow-lg">
                <p>Loading...</p>
            </div>
        `;

        document.body.appendChild(loader);
    }

    loader.classList.toggle("hidden", !show);
};
/**
 * Renders the User Dashboard.
 */
export const renderDashboard = (profile, recentSessions) => {
    appContainer.innerHTML = `
        <div class="view space-y-12 py-6 animate-fade-in">
            <!-- Header Stats -->
            <header class="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div class="stat-card p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p class="text-slate-500 text-sm font-medium">Interviews</p>
                    <h3 class="text-3xl font-bold">${profile.stats.total_interviews || 0}</h3>
                </div>
                <div class="stat-card p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p class="text-slate-500 text-sm font-medium">Avg Score</p>
                    <h3 class="text-3xl font-bold text-primary">${profile.stats.avg_score || 0}%</h3>
                </div>
                <div class="stat-card p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p class="text-slate-500 text-sm font-medium">Player Level</p>
                    <h3 class="text-3xl font-bold text-secondary">Lvl ${profile.stats.level || 1}</h3>
                </div>
                 <div class="stat-card p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p class="text-slate-500 text-sm font-medium">XP Points</p>
                    <h3 class="text-3xl font-bold text-accent">${profile.stats.xp || 0}</h3>
                </div>
            </header>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <!-- Session Creator -->
                <div class="lg:col-span-2 space-y-8">
                    <div class="p-8 bg-gradient-to-br from-primary/10 to-transparent rounded-3xl border border-primary/20">
                        <h2 class="text-2xl font-bold mb-6">Select Your Role & Practice</h2>
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4" id="role-selector">
                            ${['Frontend', 'Backend', 'Full Stack', 'DSA', 'System Design', 'ML', 'DevOps', 'Cyber', 'Data Science', 'HR'].map(role => `
                                <button class="role-btn p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-primary hover:ring-2 hover:ring-primary/20 transition-all text-center" data-role="${role}">
                                    <span class="block text-sm font-bold">${role}</span>
                                </button>
                            `).join('')}
                        </div>
                        
                        <div class="mt-8 flex items-center justify-between">
                            <div class="flex items-center space-x-4">
                                <select id="select-difficulty" class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-xl text-sm outline-none">
                                    <option value="Easy">Easy</option>
                                    <option value="Medium" selected>Medium</option>
                                    <option value="Hard">Hard</option>
                                </select>
                                <select id="select-count" class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-xl text-sm outline-none">
                                    <option value="3">3 Questions</option>
                                    <option value="5" selected>5 Questions</option>
                                    <option value="10">10 Questions</option>
                                </select>
                            </div>
                            <button id="btn-start-interview" class="px-8 py-3 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                                Start Session
                            </button>
                        </div>
                    </div>

                    <!-- Recent Activity -->
                    <div class="space-y-4">
                        <h2 class="text-xl font-bold">Recent History</h2>
                        <div class="space-y-3">
                            ${recentSessions.map(s => `
                                <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex justify-between items-center">
                                    <div>
                                        <h4 class="font-bold">${s.role} <span class="text-xs text-slate-400 font-normal">${s.difficulty}</span></h4>
                                        <p class="text-xs text-slate-500">${new Date(s.timestamp).toLocaleDateString()}</p>
                                    </div>
                                    <div class="text-right">
                                        <span class="text-lg font-bold text-primary">${s.score}%</span>
                                    </div>
                                </div>
                            `).join('') || '<p class="text-slate-500 italic">No interviews completed yet. Start your first session!</p>'}
                        </div>
                    </div>
                </div>

                <!-- Right Column: Stats & Charts -->
                <div class="space-y-8">
                     <div class="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                        <h3 class="font-bold mb-4">Performance Trend</h3>
                        <canvas id="scoreChart" height="200"></canvas>
                    </div>

                    <div class="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                        <h3 class="font-bold mb-4">Resume Parsing</h3>
                        <p class="text-xs text-slate-500 mb-4">Upload your resume to generate personalized, experience-based questions.</p>
                        <input type="file" id="resume-upload" class="hidden" accept=".pdf">
                        <button onclick="document.getElementById('resume-upload').click()" class="w-full py-3 bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl text-slate-500 font-medium hover:border-primary transition-all">
                            <i class="fas fa-cloud-upload-alt mr-2"></i> Upload PDF
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
};

/**
 * Renders the Live Interview Mode.
 */
export const renderInterviewMode = (role, currentQ, totalQ, questionText) => {
    appContainer.innerHTML = `
        <div class="interview-container flex flex-col items-center justify-center space-y-12 animate-fade-in relative">
            
            <!-- Progress Bar -->
            <div class="fixed top-24 left-0 w-full h-1 bg-slate-200 dark:bg-slate-800">
                <div class="h-full bg-primary transition-all duration-500" style="width: ${(currentQ / totalQ) * 100}%"></div>
            </div>

            <!-- Question Card -->
            <div class="w-full max-w-4xl glass-card rounded-[40px] p-12 text-center space-y-8 shadow-2xl">
                <div class="flex justify-between items-center text-sm font-bold text-primary">
                    <span>${role.toUpperCase()} INTERVIEW</span>
                    <span>QUESTION ${currentQ} OF ${totalQ}</span>
                </div>
                
                <h1 class="text-3xl md:text-4xl font-bold leading-tight" id="question-text">
                    ${questionText}
                </h1>

                <div class="flex justify-center items-center space-x-6">
                    <button id="btn-replay-audio" class="w-12 h-12 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                        <i class="fas fa-volume-up"></i>
                    </button>
                </div>
            </div>

            <!-- Answer Section -->
            <div class="w-full max-w-4xl space-y-6">
                <div class="relative">
                    <textarea id="answer-transcript" rows="6" class="w-full p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-lg outline-none focus:ring-4 focus:ring-primary/10 transition-all resize-none" placeholder="Transcribing your voice... or type here"></textarea>
                    
                    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center space-x-4">
                         <button id="btn-toggle-mic" class="w-16 h-16 rounded-full bg-primary text-white text-2xl flex items-center justify-center animate-pulse shadow-xl shadow-primary/30">
                            <i class="fas fa-microphone"></i>
                        </button>
                    </div>
                </div>

                <div class="flex justify-between items-center pt-8">
                     <button id="btn-skip" class="px-6 py-2 text-slate-500 font-bold hover:text-red-500 transition-colors">Skip Question</button>
                     <div class="flex items-center space-x-4">
                        <span id="interview-timer" class="text-xl font-mono font-bold text-primary">00:00</span>
                        <button id="btn-next-q" class="px-10 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/25 hover:scale-105 transition-all">
                             Next Question <i class="fas fa-arrow-right ml-2"></i>
                        </button>
                     </div>
                </div>
            </div>

            <!-- AI Typing Indicator (Overlay) -->
             <div id="ai-loading" class="hidden absolute inset-0 bg-white/50 dark:bg-black/50 backdrop-blur-md flex flex-center rounded-3xl z-40 items-center justify-center">
                <div class="text-center space-y-4">
                    <div class="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p class="font-bold">AI Interviewer is evaluating...</p>
                </div>
            </div>
        </div>
    `;
};

/**
 * Renders the Performance Report.
 */
export const renderReport = (session) => {
    appContainer.innerHTML = `
        <div class="view py-8 space-y-12 animate-fade-in relative">
             <div class="flex justify-between items-end">
                <div>
                    <h1 class="text-4xl font-extrabold">Interview Report</h1>
                    <p class="text-slate-500">Performance Summary for ${session.role}</p>
                </div>
                <button id="btn-export-pdf" class="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2">
                    <i class="fas fa-file-export"></i> Export PDF
                </button>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- Score Summary -->
                <div class="lg:col-span-1 p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-6">
                    <div class="relative w-48 h-48 mx-auto">
                        <svg class="w-full h-full" viewBox="0 0 100 100">
                             <circle class="text-slate-100 dark:text-slate-800" stroke-width="8" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50"/>
                             <circle class="text-primary" stroke-width="8" stroke-dasharray="251.2" stroke-dashoffset="${251.2 - (251.2 * session.score) / 100}" stroke-linecap="round" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50"/>
                        </svg>
                        <div class="absolute inset-0 flex flex-col items-center justify-center">
                            <span class="text-5xl font-black">${session.score}</span>
                            <span class="text-sm font-bold text-slate-400">OVERALL</span>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4 text-left pt-4">
                        <div class="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                             <p class="text-[10px] uppercase font-bold text-slate-500">WPM</p>
                             <p class="text-xl font-black">${session.voice_stats?.wpm || 0}</p>
                        </div>
                        <div class="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                             <p class="text-[10px] uppercase font-bold text-slate-500">Confidence</p>
                             <p class="text-xl font-black">${session.voice_stats?.confidence || 'N/A'}</p>
                        </div>
                    </div>
                </div>

                <!-- Detailed Feedback Area -->
                <div class="lg:col-span-2 space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="p-6 bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/30 rounded-3xl">
                            <h4 class="font-bold flex items-center gap-2 mb-3"><i class="fas fa-check-circle text-green-500"></i> Strengths</h4>
                             <ul class="text-sm space-y-2 text-slate-600 dark:text-slate-300">
                                ${session.strengths?.map(s => `<li>• ${s}</li>`).join('') || '<li>Good overall progress.</li>'}
                             </ul>
                        </div>
                         <div class="p-6 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-3xl">
                            <h4 class="font-bold flex items-center gap-2 mb-3"><i class="fas fa-exclamation-triangle text-red-500"></i> Areas for Growth</h4>
                             <ul class="text-sm space-y-2 text-slate-600 dark:text-slate-300">
                                ${session.weaknesses?.map(w => `<li>• ${w}</li>`).join('') || '<li>Focus on technical depth.</li>'}
                             </ul>
                        </div>
                    </div>

                    <div class="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4">
                        <h3 class="font-bold text-xl">AI Improvement Roadmap</h3>
                        <div class="space-y-4">
                            ${session.tips?.map((tip, i) => `
                                <div class="flex items-start gap-4">
                                    <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">${i + 1}</div>
                                    <p class="text-slate-600 dark:text-slate-300">${tip}</p>
                                </div>
                            `).join('') || '<p>Keep practicing regularly!</p>'}
                        </div>
                    </div>
                </div>
            </div>

            <div class="text-center pt-8">
                 <button id="btn-back-dashboard" class="text-slate-500 font-bold hover:text-primary transition-colors underline">Return to Dashboard</button>
            </div>
        </div>
    `;
};

/**
 * Renders the Career Coach Chat View.
 */
export const renderCoach = () => {
    appContainer.innerHTML = `
         <div class="view max-w-4xl mx-auto py-6 flex flex-col h-[calc(100vh-180px)]">
            <header class="mb-8">
                <h1 class="text-3xl font-extrabold">AI Career Coach</h1>
                <p class="text-slate-500">Get Personalized Career Advice & Growth Strategies</p>
            </header>

            <div id="chat-window" class="flex-grow bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[40px] p-8 overflow-y-auto mb-6 space-y-6">
                <div class="bg-primary/5 p-6 rounded-3xl rounded-tl-none self-start max-w-[80%] border border-primary/10">
                    <p class="font-medium">👋 Hello! I'm your Career Coach. Whether you're switching roles, negotiating salary, or looking for specific skill advice, ask me anything!</p>
                </div>
            </div>

            <div class="flex gap-4">
                <input type="text" id="coach-input" class="flex-grow p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl outline-none focus:ring-4 focus:ring-primary/10" placeholder="Type your question...">
                <button id="btn-coach-send" class="w-16 h-16 bg-primary text-white rounded-3xl text-xl flex items-center justify-center shadow-lg shadow-primary/20">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
         </div>
    `;
};


