/**
 * Voice Service for InterviewPro AI
 * Handles Text-to-Speech (TTS) and Speech-to-Text (STT)
 */

export class VoiceService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.recognition = null;
        this.isRecording = false;
        this.transcript = "";

        // Initialize Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';

            this.recognition.onresult = (event) => {
                let interimTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        this.transcript += event.results[i][0].transcript + ' ';
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                
                // Dispatch custom event for real-time UI update
                const ev = new CustomEvent('voice-transcript', { 
                    detail: { 
                        final: this.transcript, 
                        interim: interimTranscript 
                    } 
                });
                window.dispatchEvent(ev);
            };

            this.recognition.onerror = (event) => {
                console.error("Speech Recognition Error:", event.error);
                this.stopRecording();
            };
        } else {
            console.warn("Speech Recognition not supported in this browser.");
        }
    }

    /**
     * Reads text aloud using SpeechSynthesis.
     */
    speak(text, onEnd = null) {
        if (!this.synth) return;
        
        // Cancel any ongoing speech
        this.synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Pick a professional sounding voice if available
        const voices = this.synth.getVoices();
        const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Female')) || voices[0];
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.pitch = 1;
        utterance.rate = 1;
        
        if (onEnd) utterance.onend = onEnd;
        
        this.synth.speak(utterance);
    }

    /**
     * Starts voice recording (STT).
     */
    startRecording() {
        if (!this.recognition || this.isRecording) return;
        
        this.transcript = "";
        this.recognition.start();
        this.isRecording = true;
        console.log("Voice recording started...");
    }

    /**
     * Stops voice recording.
     */
    stopRecording() {
        if (!this.recognition || !this.isRecording) return;
        
        this.recognition.stop();
        this.isRecording = false;
        console.log("Voice recording stopped.");
        return this.transcript.trim();
    }

    /**
     * Calculates Voice Metrics (WPM, Fillers, Confidence).
     */
    analyzeVoice(transcript, durationSeconds) {
        if (!transcript) return { wpm: 0, confidence: "N/A", fillers: 0 };

        const words = transcript.split(/\s+/).filter(w => w.length > 0);
        const wordCount = words.length;
        
        // 1. Words Per Minute (WPM)
        const wpm = Math.round((wordCount / durationSeconds) * 60) || 0;

        // 2. Filler Word Detection
        const fillers = ["um", "uh", "like", "you know", "actually", "basically", "literally", "sort of"];
        const fillerCount = words.filter(word => fillers.includes(word.toLowerCase())).length;

        // 3. Confidence Score (Heuristic based on fillers and length)
        let confidenceScore = 100;
        if (wpm < 80 || wpm > 180) confidenceScore -= 20; // Too slow or too fast
        confidenceScore -= (fillerCount * 5); // Deduct for each filler
        
        let level = "Professional";
        if (confidenceScore < 60) level = "Shaky";
        else if (confidenceScore < 85) level = "Confident";

        return {
            wpm,
            fillers: fillerCount,
            confidence: level,
            score: Math.max(0, confidenceScore)
        };
    }
}

// Export a singleton instance
export const voiceService = new VoiceService();
