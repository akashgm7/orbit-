const { auth } = require('../config/firebase');

const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: No token provided'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Verify the ID token
        const decodedToken = await auth.verifyIdToken(token);

        // Add user info to request
        req.user = decodedToken;

        next();
    } catch (error) {
        console.error('Error verifying token:', error);
        return res.status(403).json({
            success: false,
            message: 'Unauthorized: Invalid token',
            code: error.code
        });
    }
};

module.exports = verifyToken;
