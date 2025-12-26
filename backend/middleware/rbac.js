const Video = require('../models/Video');

// Check if user owns the resource or is admin
exports.checkOwnership = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Check ownership or admin role
        if (video.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this video'
            });
        }

        req.video = video;
        next();
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Role hierarchy permissions
const roleHierarchy = {
    admin: ['admin', 'editor', 'viewer'],
    editor: ['editor', 'viewer'],
    viewer: ['viewer']
};

// Check if user has required permission level
exports.hasPermission = (requiredRole) => {
    return (req, res, next) => {
        const userRole = req.user.role;
        const allowedRoles = roleHierarchy[userRole] || [];

        if (!allowedRoles.includes(requiredRole)) {
            return res.status(403).json({
                success: false,
                message: 'Insufficient permissions'
            });
        }
        next();
    };
};
