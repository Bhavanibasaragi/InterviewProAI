import { 
    auth, 
    db 
} from './firebase-config.js';
import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signInWithPopup, 
    GoogleAuthProvider, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import { 
    doc, 
    setDoc, 
    getDoc 
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

const googleProvider = new GoogleAuthProvider();

// DOM elements for Auth
const authModal = document.getElementById('auth-modal');
const authModalContent = document.getElementById('auth-modal-content');
const emailInput = document.getElementById('auth-email');
const passwordInput = document.getElementById('auth-password');
const authSubmitBtn = document.getElementById('btn-auth-submit');
const googleLoginBtn = document.getElementById('btn-google-login');
const authTriggerBtn = document.getElementById('btn-login-trigger');
const authSection = document.getElementById('auth-section');

// Toggle Auth Modal
export const toggleAuthModal = (show) => {
    if (show) {
        authModal.classList.remove('hidden');
        setTimeout(() => {
            authModal.classList.add('active');
            authModalContent.classList.remove('scale-95', 'opacity-0');
            authModalContent.classList.add('scale-100', 'opacity-100');
        }, 10);
    } else {
        authModalContent.classList.remove('scale-100', 'opacity-100');
        authModalContent.classList.add('scale-95', 'opacity-0');
        setTimeout(() => {
            authModal.classList.remove('active');
            authModal.classList.add('hidden');
        }, 300);
    }
};

// Create User in Firestore if not exists
const syncUserToFirestore = async (user) => {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
        const userData = {
            uid: user.uid,
            name: user.displayName || user.email.split('@')[0],
            email: user.email,
            photoURL: user.photoURL || '',
            role_preferences: [],
            sessions: [],
            stats: {
                total_interviews: 0,
                avg_score: 0,
                xp: 0,
                level: 1,
                streak: 0,
                last_active: new Date().toISOString()
            },
            created_at: new Date().toISOString()
        };
        await setDoc(userRef, userData);
        console.log("New user profile created in Firestore.");
    }
};

// Email/Password Login & Register (Auto-handles both)
const handleAuthSubmit = async () => {
    const email = emailInput.value;
    const password = passwordInput.value;

    if (!email || !password) return alert("Please enter email and password.");

    try {
        // Try sign in
        const result = await signInWithEmailAndPassword(auth, email, password);
        console.log("Logged in:", result.user);
        toggleAuthModal(false);
    } catch (error) {
        // If user not found, try sign up
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
            try {
                const result = await createUserWithEmailAndPassword(auth, email, password);
                await syncUserToFirestore(result.user);
                toggleAuthModal(false);
            } catch (signupError) {
                alert("Auth Error: " + signupError.message);
            }
        } else {
            alert("Auth Error: " + error.message);
        }
    }
};

// Google Auth
const handleGoogleLogin = async () => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        await syncUserToFirestore(result.user);
        toggleAuthModal(false);
    } catch (error) {
        alert("Google Login Error: " + error.message);
    }
};

// Logout
export const handleLogout = async () => {
    try {
        await signOut(auth);
        window.location.hash = ''; // Reset to landing
    } catch (error) {
        console.error("Logout Error:", error);
    }
};

// Auth State Observer
onAuthStateChanged(auth, (user) => {
    if (user) {
        console.log("User is authenticated:", user.email);
        updateUIForAuthenticatedUser(user);
    } else {
        console.log("User is NOT authenticated.");
        updateUIForGuest();
    }
});

const updateUIForAuthenticatedUser = (user) => {
    authSection.innerHTML = `
        <div class="flex items-center space-x-4">
            <button id="btn-profile" class="flex items-center space-x-2 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">
                <img src="${user.photoURL || 'https://ui-avatars.com/api/?name=' + user.email}" class="w-8 h-8 rounded-full border border-primary">
                <span class="hidden lg:block font-medium text-sm">${user.displayName || user.email.split('@')[0]}</span>
            </button>
            <button id="btn-logout" class="text-slate-500 hover:text-red-500 text-sm font-semibold">Logout</button>
        </div>
    `;

    document.getElementById('btn-logout').addEventListener('click', handleLogout);
    
    // Redirect to Dashboard if on landing
    if (window.location.hash === '' || window.location.hash === '#landing') {
        window.location.hash = '#dashboard';
    }
};

const updateUIForGuest = () => {
    authSection.innerHTML = `
        <button id="btn-login-trigger" class="px-6 py-2 bg-primary text-white rounded-full font-semibold hover:bg-opacity-90 shadow-lg shadow-primary/25 transition-all">Get Started</button>
    `;
    document.getElementById('btn-login-trigger').addEventListener('click', () => toggleAuthModal(true));
};

// Event Listeners
authSubmitBtn.addEventListener('click', handleAuthSubmit);
googleLoginBtn.addEventListener('click', handleGoogleLogin);
document.querySelectorAll('.modal-closer').forEach(el => el.addEventListener('click', () => toggleAuthModal(false)));
if (authTriggerBtn) authTriggerBtn.addEventListener('click', () => toggleAuthModal(true));
