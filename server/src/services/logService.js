const { db, admin } = require('../config/firebase');
const { parseISO, isSameDay, subDays, startOfDay } = require('date-fns');

const COLLECTION_NAME = 'logs';

/**
 * Calculate XP required for next level
 * Formula: 100 * (Level ^ 1.5)
 */
const calculateNextLevelXp = (level) => {
    return Math.floor(100 * Math.pow(level, 1.5));
};

/**
 * Log progress, update skill stats (XP, Level, Streak)
 */
const createLog = async (userId, logData) => {
    const { skillId, durationMinutes, notes, date } = logData;
    const logDate = date ? parseISO(date) : new Date();

    const skillRef = db.collection('users').doc(userId).collection('skills').doc(skillId);

    // Run as a Transaction to ensure consistency
    return await db.runTransaction(async (t) => {
        const skillDoc = await t.get(skillRef);

        if (!skillDoc.exists) {
            throw new Error('Skill not found');
        }

        const skill = skillDoc.data();

        // 1. Create Log Entry
        const newLogRef = db.collection('users').doc(userId).collection(COLLECTION_NAME).doc();
        const xpEarned = Math.floor(durationMinutes * 10); // 10 XP per minute logging

        const newLog = {
            id: newLogRef.id,
            skillId,
            skillName: skill.name,
            durationMinutes,
            xpEarned,
            notes: notes || '',
            date: logDate.toISOString().split('T')[0], // YYYY-MM-DD
            timestamp: admin.firestore.Timestamp.fromDate(logDate),
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };

        t.set(newLogRef, newLog);

        // 2. Calculate Streak
        const streakData = skill.streak || { current: 0, max: 0, lastLogDate: null };
        let { current, max, lastLogDate } = streakData;
        let newCurrentStreak = current || 0;

        const today = startOfDay(logDate);
        const lastDate = lastLogDate ? lastLogDate.toDate() : null;

        if (lastDate) {
            const yesterday = subDays(today, 1);

            if (isSameDay(lastDate, today)) {
                // Already logged today
                console.log("Already logged today, streak unchanged");
            } else if (isSameDay(lastDate, yesterday)) {
                // Logged yesterday, streak continues!
                newCurrentStreak += 1;
            } else {
                // Streak broken
                newCurrentStreak = 1;
            }
        } else {
            // First log ever
            newCurrentStreak = 1;
        }

        const newMaxStreak = Math.max(max, newCurrentStreak);

        // 3. Calculate XP & Level
        let newXp = (skill.currentXp || 0) + xpEarned;
        let newLevel = skill.level || 1;
        let nextXp = skill.nextLevelXp || 100;
        let leveledUp = false;

        // Level Up Loop (in case of massive XP gain)
        while (newXp >= nextXp) {
            newXp -= nextXp;
            newLevel++;
            nextXp = calculateNextLevelXp(newLevel);
            leveledUp = true;
        }

        // 4. Update Skill
        const skillUpdate = {
            level: newLevel,
            currentXp: newXp,
            nextLevelXp: nextXp,
            'streak.current': newCurrentStreak,
            'streak.max': newMaxStreak,
            'streak.lastLogDate': admin.firestore.Timestamp.fromDate(logDate),
            totalSessions: admin.firestore.FieldValue.increment(1), // Increment total sessions
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        t.update(skillRef, skillUpdate);

        return {
            log: newLog,
            skillUpdate,
            leveledUp
        };
    });
};

/**
 * Get Logs for User
 */
const getLogs = async (userId, filters = {}) => {
    let query = db.collection('users').doc(userId).collection(COLLECTION_NAME);

    if (filters.skillId) {
        query = query.where('skillId', '==', filters.skillId);
    }

    // Default sort by date desc
    query = query.orderBy('timestamp', 'desc');

    if (filters.limit) {
        query = query.limit(Number(filters.limit));
    }

    const snapshot = await query.get();
    return snapshot.docs.map(doc => doc.data());
};

module.exports = {
    createLog,
    getLogs
};
