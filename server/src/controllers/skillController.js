const skillService = require('../services/skillService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const createSkill = async (req, res) => {
    try {
        const { uid } = req.user;
        const skill = await skillService.createSkill(uid, req.body);
        return successResponse(res, skill, 'Skill created successfully', 201);
    } catch (error) {
        return errorResponse(res, 'Failed to create skill', 500, error);
    }
};

const getSkills = async (req, res) => {
    try {
        const { uid } = req.user;
        const skills = await skillService.getSkills(uid);
        return successResponse(res, skills, 'Skills retrieved successfully');
    } catch (error) {
        return errorResponse(res, 'Failed to fetch skills', 500, error);
    }
};

const getSkill = async (req, res) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;
        const skill = await skillService.getSkillById(uid, id);

        if (!skill) {
            return errorResponse(res, 'Skill not found', 404);
        }

        return successResponse(res, skill, 'Skill retrieved successfully');
    } catch (error) {
        return errorResponse(res, 'Error fetching skill', 500, error);
    }
};

const updateSkill = async (req, res) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;
        const updatedSkill = await skillService.updateSkill(uid, id, req.body);
        return successResponse(res, updatedSkill, 'Skill updated successfully');
    } catch (error) {
        return errorResponse(res, 'Failed to update skill', 500, error);
    }
};

const deleteSkill = async (req, res) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;
        await skillService.deleteSkill(uid, id);
        return successResponse(res, null, 'Skill deleted successfully');
    } catch (error) {
        return errorResponse(res, 'Failed to delete skill', 500, error);
    }
};

module.exports = {
    createSkill,
    getSkills,
    getSkill,
    updateSkill,
    deleteSkill
};
