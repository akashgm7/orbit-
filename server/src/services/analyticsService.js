const { db, admin } = require('../config/firebase');
const { startOfWeek, endOfWeek, subDays, differenceInDays, startOfDay } = require('date-fns');

/**
 * Analytics Formulas:
 * 1. Weekly Time: Sum(durationMinutes) for logs within [StartOfWeek, EndOfWeek].
 * 2. Velocity: WeeklyTime / 60 (Hours/Week).
 * 3. Stagnancy: (Today - LastLogDate) > 14 days.
 * 4. Focus Imbalance: TopSkillTime / TotalTime > 0.7 (70% concentration on one skill).
 */

const COLLECTION_LOGS = 'logs';
const COLLECTION_SKILLS = 'skills';

/**
 * Get aggregated weekly stats
 */
const getWeeklyOverview = async (userId) => {
    try {
        console.log(`[Analytics] Starting generation for ${userId}`);

        // 1. Fetch ALL Active Skills first
        const skillsRef = db.collection('users').doc(userId).collection(COLLECTION_SKILLS);
        const skillsSnapshot = await skillsRef.get();

        // Initialize skillMap with ALL skills (0 minutes)
        const skillMap = {};

        skillsSnapshot.forEach(doc => {
            const data = doc.data();
            skillMap[doc.id] = {
                name: data.name,
                color: data.color || '#CCFF00',
                minutes: 0,
                distinctDays: new Set()
            };
        });

        // 2. Fetch Logs (Last 14 Days for safety window)
        const now = new Date();
        const start = startOfDay(subDays(now, 14));
        const startTimestamp = admin.firestore.Timestamp.fromDate(start);

        const logsRef = db.collection('users').doc(userId).collection(COLLECTION_LOGS);
        const snapshot = await logsRef.where('timestamp', '>=', startTimestamp).get();

        const logs = [];
        snapshot.forEach(doc => logs.push(doc.data()));
        console.log(`[Analytics] Found ${logs.length} logs`);

        // 3. Process Data
        const dailyMap = {};
        let totalMinutes = 0;

        // Initialize last 7 days in dailyMap
        for (let i = 0; i < 7; i++) {
            const d = subDays(now, i);
            const key = d.toISOString().split('T')[0];
            dailyMap[key] = { totalMinutes: 0, skills: {} };
        }

        logs.forEach(log => {
            const logDateStr = log.date;

            // Handle deleted skills: SKIP them.
            // User requested that deleted tasks should vanish from analytics.
            if (!skillMap[log.skillId]) {
                return; // Skip this log if skill is not active
            }

            // Only count if within the last 7 days for the "Weekly Total" metrics
            const isRecent = dailyMap[logDateStr] !== undefined;

            if (isRecent) {
                // Update total stats
                skillMap[log.skillId].minutes += log.durationMinutes;
                skillMap[log.skillId].distinctDays.add(log.date);
                totalMinutes += log.durationMinutes;

                // Update Daily Map
                dailyMap[logDateStr].totalMinutes += log.durationMinutes;

                if (!dailyMap[logDateStr].skills[log.skillId]) {
                    dailyMap[logDateStr].skills[log.skillId] = {
                        name: log.skillName,
                        color: skillMap[log.skillId].color,
                        minutes: 0
                    };
                }
                dailyMap[logDateStr].skills[log.skillId].minutes += log.durationMinutes;
            }
        });

        // ... existing snippet ...

        // 4. Format Output

        // Calculate Total Lifetime XP based on Skill Levels
        // Formula: Sum of XP for all completed levels + current XP
        let totalLifetimeXp = 0;

        const calculateLevelXp = (level) => Math.floor(100 * Math.pow(level, 1.5));

        // Iterate over ALL active skills (snapshot from step 1) to sum their total XP
        skillsSnapshot.forEach(doc => {
            const s = doc.data();
            let skillTotalXp = s.currentXp || 0;
            const currentLevel = s.level || 1;

            // Add XP for all previous completed levels
            for (let i = 1; i < currentLevel; i++) {
                skillTotalXp += calculateLevelXp(i);
            }
            totalLifetimeXp += skillTotalXp;
        });

        // Stacked Chart Data
        const dailyBreakdown = Object.keys(dailyMap).sort().map(dateStr => {
            const dayData = dailyMap[dateStr];
            return {
                date: dateStr,
                totalMinutes: dayData.totalMinutes,
                skills: Object.values(dayData.skills)
            };
        });

        // Skill List Breakdown
        const breakdown = Object.values(skillMap).map(data => ({
            name: data.name,
            color: data.color,
            minutes: data.minutes,
            hours: Number((data.minutes / 60).toFixed(1)),
            velocity: Number((data.minutes / 60).toFixed(1)),
            frequency: data.distinctDays.size
        }));

        // Sort by minutes (desc)
        breakdown.sort((a, b) => b.minutes - a.minutes);

        return {
            totalXp: totalLifetimeXp, // Added Total XP
            totalMinutes,
            totalHours: Number((totalMinutes / 60).toFixed(1)),
            breakdown,
            dailyActivity: dailyBreakdown,
            imbalanceAlert: null
        };

    } catch (error) {
        console.error("Analytics Error:", error);
        throw error;
    }
};

/**
 * Identify stagnant skills
 */
const getStagnantSkills = async (userId) => {
    const skillsRef = db.collection('users').doc(userId).collection(COLLECTION_SKILLS);
    const snapshot = await skillsRef.get();

    const stagnantSkills = [];
    const now = new Date();
    const STAGNANCY_THRESHOLD_DAYS = 14;

    snapshot.forEach(doc => {
        const skill = doc.data();
        const lastLog = skill.streak?.lastLogDate?.toDate();

        if (lastLog) {
            const daysSince = differenceInDays(now, lastLog);
            if (daysSince > STAGNANCY_THRESHOLD_DAYS) {
                stagnantSkills.push({
                    id: doc.id,
                    name: skill.name,
                    daysInactive: daysSince,
                    lastActive: lastLog.toISOString()
                });
            }
        } else {
            // Never logged? maybe stagnant if created long ago
            const created = skill.createdAt?.toDate();
            if (created && differenceInDays(now, created) > STAGNANCY_THRESHOLD_DAYS) {
                stagnantSkills.push({
                    id: doc.id,
                    name: skill.name,
                    daysInactive: differenceInDays(now, created),
                    status: 'NEVER_LOGGED'
                });
            }
        }
    });

    return stagnantSkills;
};

module.exports = {
    getWeeklyOverview,
    getStagnantSkills
};
