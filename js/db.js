import { db, auth } from './firebase-config.js';
import {
    doc,
    getDoc,
    updateDoc,
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    arrayUnion
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

/**
 * Fetches the current user's profile from Firestore.
 */
export const getUserProfile = async () => {
    const user = auth.currentUser;
    if (!user) return null;

    try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        return userSnap.exists() ? userSnap.data() : null;
    } catch (error) {
        console.error("Error fetching user profile:", error);
        return null;
    }
};

/**
 * Saves a completed interview session to Firestore.
 */
export const saveInterviewSession = async (sessionData) => {
    const user = auth.currentUser;
    if (!user) return null;

    try {
        // 1. Add session to 'sessions' collection
        const sessionsRef = collection(db, "sessions");
        const docRef = await addDoc(sessionsRef, {
            uid: user.uid,
            ...sessionData,
            timestamp: new Date().toISOString()
        });

        // 2. Update user document with session ID and stats
        const userRef = doc(db, "users", user.uid);
        const profile = await getUserProfile();

        const newTotal = (profile.stats.total_interviews || 0) + 1;
        const newAvg = ((profile.stats.avg_score || 0) * (newTotal - 1) + sessionData.score) / newTotal;
        const newXP = (profile.stats.xp || 0) + Math.round(sessionData.score * 10);
        const newLevel = Math.floor(newXP / 1000) + 1;

        await updateDoc(userRef, {
            sessions: arrayUnion(docRef.id),
            "stats.total_interviews": newTotal,
            "stats.avg_score": parseFloat(newAvg.toFixed(2)),
            "stats.xp": newXP,
            "stats.level": newLevel,
            "stats.last_active": new Date().toISOString()
        });

        return docRef.id;
    } catch (error) {
        console.error("Error saving interview session:", error);
        return null;
    }
};

/**
 * Fetches recent interview sessions for the dashboard.
 */
export const getRecentSessions = async (count = 5) => {
    const user = auth.currentUser;
    if (!user) return [];

    try {
        const sessionsRef = collection(db, "sessions");
        const q = query(
            sessionsRef,
            where("uid", "==", user.uid),
            orderBy("timestamp", "desc"),
            limit(count)
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching recent sessions:", error);
        return [];
    }
};

/**
 * Fetches comprehensive analytics for charts.
 */
export const getUserAnalytics = async () => {
    const user = auth.currentUser;
    if (!user) return null;

    try {
        const sessionsRef = collection(db, "sessions");
        const q = query(sessionsRef, where("uid", "==", user.uid), orderBy("timestamp", "asc"));
        const querySnapshot = await getDocs(q);
        const sessions = querySnapshot.docs.map(doc => doc.data());

        // Process data for charts
        const roleStats = {};
        const scoreTrend = sessions.map(s => s.score);
        const labels = sessions.map(s => new Date(s.timestamp).toLocaleDateString());

        sessions.forEach(s => {
            if (!roleStats[s.role]) roleStats[s.role] = { total: 0, count: 0 };
            roleStats[s.role].total += s.score;
            roleStats[s.role].count += 1;
        });

        const roleLabels = Object.keys(roleStats);
        const roleScores = roleLabels.map(r => (roleStats[r].total / roleStats[r].count).toFixed(2));

        return {
            labels,
            scoreTrend,
            roleLabels,
            roleScores
        };
    } catch (error) {
        console.error("Error fetching analytics:", error);
        return null;
    }
};
