const logService = require('../services/logService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const createLog = async (req, res) => {
    try {
        const { uid } = req.user;
        const result = await logService.createLog(uid, req.body);
        return successResponse(res, result, 'Progress logged successfully', 201);
    } catch (error) {
        return errorResponse(res, 'Failed to log progress', 500, error);
    }
};

const getLogs = async (req, res) => {
    try {
        const { uid } = req.user;
        const filters = req.query;
        const logs = await logService.getLogs(uid, filters);
        return successResponse(res, logs, 'Logs retrieved successfully');
    } catch (error) {
        return errorResponse(res, 'Failed to fetch logs', 500, error);
    }
};

module.exports = {
    createLog,
    getLogs
};
