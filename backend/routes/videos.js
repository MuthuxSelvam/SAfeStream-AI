const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const Video = require('../models/Video');
const { protect, authorize } = require('../middleware/auth');
const { checkOwnership } = require('../middleware/rbac');

// Configure multer for video uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only video files are allowed.'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 500 * 1024 * 1024 // 500MB limit
    }
});

// @desc    Upload video
// @route   POST /api/videos/upload
// @access  Private (Editor/Admin)
router.post('/upload', protect, authorize('editor', 'admin'), upload.single('video'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a video file'
            });
        }

        const { title, description, tags } = req.body;

        const video = await Video.create({
            title: title || req.file.originalname,
            description: description || '',
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
            owner: req.user.id,
            organization: req.user.organization,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
            status: 'pending'
        });

        // Get the video processor from app and start processing
        const videoProcessor = req.app.get('videoProcessor');
        if (videoProcessor) {
            // Process video asynchronously
            videoProcessor.processVideo(video._id, req.user.id).catch(err => {
                console.error('Video processing error:', err);
            });
        }

        res.status(201).json({
            success: true,
            data: video,
            message: 'Video uploaded successfully. Processing started.'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

// @desc    Get all videos for current user
// @route   GET /api/videos
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { status, classification, search, sortBy, order } = req.query;

        // Build query
        let query = {};

        // Multi-tenant: filter by user (unless admin)
        if (req.user.role !== 'admin') {
            query.owner = req.user.id;
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by classification
        if (classification) {
            query.classification = classification;
        }

        // Search by title
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        // Build sort
        let sort = {};
        if (sortBy) {
            sort[sortBy] = order === 'asc' ? 1 : -1;
        } else {
            sort.createdAt = -1;
        }

        const videos = await Video.find(query)
            .sort(sort)
            .populate('owner', 'name email');

        res.status(200).json({
            success: true,
            count: videos.length,
            data: videos
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

// @desc    Get single video
// @route   GET /api/videos/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const video = await Video.findById(req.params.id).populate('owner', 'name email');

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Check ownership for non-admins
        if (req.user.role !== 'admin' && video.owner._id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this video'
            });
        }

        res.status(200).json({
            success: true,
            data: video
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

// @desc    Stream video
// @route   GET /api/videos/:id/stream
// @access  Private
router.get('/:id/stream', protect, async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Check ownership for non-admins
        if (req.user.role !== 'admin' && video.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this video'
            });
        }

        const videoPath = path.join(__dirname, '../uploads', video.filename);

        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({
                success: false,
                message: 'Video file not found'
            });
        }

        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            // Parse Range header
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunkSize = end - start + 1;

            const file = fs.createReadStream(videoPath, { start, end });

            res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunkSize,
                'Content-Type': video.mimetype
            });

            file.pipe(res);
        } else {
            // No range requested, send entire file
            res.writeHead(200, {
                'Content-Length': fileSize,
                'Content-Type': video.mimetype
            });

            fs.createReadStream(videoPath).pipe(res);
        }
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

// @desc    Update video
// @route   PUT /api/videos/:id
// @access  Private (Editor/Admin)
router.put('/:id', protect, authorize('editor', 'admin'), async (req, res) => {
    try {
        let video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Check ownership for non-admins
        if (req.user.role !== 'admin' && video.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this video'
            });
        }

        const { title, description, tags } = req.body;

        video = await Video.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                tags: tags ? tags.split(',').map(tag => tag.trim()) : video.tags
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: video
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

// @desc    Delete video
// @route   DELETE /api/videos/:id
// @access  Private (Editor/Admin)
router.delete('/:id', protect, authorize('editor', 'admin'), async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Check ownership for non-admins
        if (req.user.role !== 'admin' && video.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this video'
            });
        }

        // Delete video file
        const videoPath = path.join(__dirname, '../uploads', video.filename);
        if (fs.existsSync(videoPath)) {
            fs.unlinkSync(videoPath);
        }

        await Video.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            data: {},
            message: 'Video deleted successfully'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

// @desc    Reprocess video
// @route   POST /api/videos/:id/reprocess
// @access  Private (Editor/Admin)
router.post('/:id/reprocess', protect, authorize('editor', 'admin'), async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Check ownership for non-admins
        if (req.user.role !== 'admin' && video.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to reprocess this video'
            });
        }

        // Reset video status
        video.status = 'pending';
        video.processingProgress = 0;
        video.sensitivityScore = 0;
        video.classification = 'pending';
        await video.save();

        // Start reprocessing
        const videoProcessor = req.app.get('videoProcessor');
        if (videoProcessor) {
            videoProcessor.processVideo(video._id, req.user.id).catch(err => {
                console.error('Video reprocessing error:', err);
            });
        }

        res.status(200).json({
            success: true,
            data: video,
            message: 'Video reprocessing started'
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

module.exports = router;
