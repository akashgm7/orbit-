const analyticsService = require('../services/analyticsService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const getOverview = async (req, res) => {
    try {
        const { uid } = req.user;
        const stats = await analyticsService.getWeeklyOverview(uid);
        return successResponse(res, stats, 'Weekly analytics retrieved');
    } catch (error) {
        return errorResponse(res, 'Failed to calculate analytics', 500, error);
    }
};

const getStagnancy = async (req, res) => {
    try {
        const { uid } = req.user;
        const stagnant = await analyticsService.getStagnantSkills(uid);
        return successResponse(res, stagnant, 'Stagnancy report retrieved');
    } catch (error) {
        return errorResponse(res, 'Failed to check stagnancy', 500, error);
    }
};

module.exports = {
    getOverview,
    getStagnancy
};
