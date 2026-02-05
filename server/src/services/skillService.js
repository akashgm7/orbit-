const { db, admin } = require('../config/firebase');

const COLLECTION_NAME = 'skills';

// Helper to get user skills collection ref
const getUserSkillsRef = (userId) => db.collection('users').doc(userId).collection(COLLECTION_NAME);

/**
 * Create a new skill
 */
const createSkill = async (userId, skillData) => {
    const { name, category, color, icon, orbitRadius, targetDays } = skillData;

    // Initial State
    const newSkill = {
        userId,
        name,
        category: category || 'General',
        color: color || '#FFFFFF',
        icon: icon || 'planet',
        orbitRadius: orbitRadius || 1, // Default visual position
        targetDays: targetDays ? Number(targetDays) : 0, // 0 means no target
        totalSessions: 0, // Track total logs for percentage
        level: 1,
        currentXp: 0,
        nextLevelXp: 100, // Starting XP requirement
        streak: {
            current: 0,
            max: 0,
            lastLogDate: null,
            isFrozen: false
        },
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await getUserSkillsRef(userId).add(newSkill);
    return { id: docRef.id, ...newSkill };
};

/**
 * Get all skills for a user
 */
const getSkills = async (userId) => {
    const snapshot = await getUserSkillsRef(userId).orderBy('createdAt').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Get single skill details
 */
const getSkillById = async (userId, skillId) => {
    const docRef = getUserSkillsRef(userId).doc(skillId);
    const doc = await docRef.get(); // Correct method is get() for document snapshot

    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
};

/**
 * Update skill (visuals/metadata only)
 */
const updateSkill = async (userId, skillId, updateData) => {
    const docRef = getUserSkillsRef(userId).doc(skillId);

    // Whitelist allowed update fields to prevent tampering with XP/Streaks directly via this API
    const { name, color, icon, orbitRadius, category, targetDays } = updateData;
    const cleanUpdates = {};
    if (name) cleanUpdates.name = name;
    if (color) cleanUpdates.color = color;
    if (icon) cleanUpdates.icon = icon;
    if (orbitRadius) cleanUpdates.orbitRadius = orbitRadius;
    if (category) cleanUpdates.category = category;
    if (targetDays !== undefined) cleanUpdates.targetDays = Number(targetDays);

    cleanUpdates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await docRef.update(cleanUpdates);
    return { id: skillId, ...cleanUpdates }; // Return partial updates or fetch full if needed
};

/**
 * Delete a skill (and potentially its subcollections - Note: Firestore doesn't recursive delete automatically)
 * For MVP, we will just delete the skill document.
 */
const deleteSkill = async (userId, skillId) => {
    const docRef = getUserSkillsRef(userId).doc(skillId);
    await docRef.delete();
    return true;
};

module.exports = {
    createSkill,
    getSkills,
    getSkillById,
    updateSkill,
    deleteSkill
};
