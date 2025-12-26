const Video = require('../models/Video');

class VideoProcessor {
    constructor(io) {
        this.io = io;
    }

    // Simulate video sensitivity analysis with progress updates
    async processVideo(videoId, userId) {
        try {
            const video = await Video.findById(videoId);
            if (!video) {
                throw new Error('Video not found');
            }

            // Update status to processing
            video.status = 'processing';
            video.processingDetails = {
                ...video.processingDetails,
                startedAt: new Date()
            };
            await video.save();

            // Emit processing started
            this.emitProgress(userId, videoId, {
                status: 'processing',
                progress: 0,
                message: 'Starting sensitivity analysis...'
            });

            // Simulate processing stages
            const stages = [
                { progress: 10, message: 'Extracting video frames...' },
                { progress: 25, message: 'Analyzing visual content...' },
                { progress: 40, message: 'Processing audio track...' },
                { progress: 55, message: 'Detecting sensitive content...' },
                { progress: 70, message: 'Running classification model...' },
                { progress: 85, message: 'Generating sensitivity report...' },
                { progress: 95, message: 'Finalizing analysis...' }
            ];

            for (const stage of stages) {
                await this.delay(1000 + Math.random() * 1000);

                video.processingProgress = stage.progress;
                await video.save();

                this.emitProgress(userId, videoId, {
                    status: 'processing',
                    progress: stage.progress,
                    message: stage.message
                });
            }

            // ============================================================
            // VIDEO SENSITIVITY CLASSIFICATION LOGIC
            // ============================================================
            // This simulates AI-based content analysis for demonstration.
            // In production, integrate with real ML models (e.g., TensorFlow, AWS Rekognition).
            //
            // CLASSIFICATION RULES:
            // ---------------------
            // 1. FLAGGED (Score: 70-100): Video title contains sensitive keywords
            // 2. SAFE (Score: 0-30): All other videos are considered safe
            // ============================================================

            let sensitivityScore;
            let classification;
            const title = video.title.toLowerCase();

            // Define flagged keywords (would be ML-detected in production)
            const FLAGGED_KEYWORDS = [
                'unsafe', 'flag', 'flagged',
                'sensitive', 'violence', 'violent',
                'adult', 'explicit', 'nsfw',
                'danger', 'warning', 'restricted'
            ];

            // Check if title contains any flagged keywords
            const containsFlaggedKeyword = FLAGGED_KEYWORDS.some(keyword =>
                title.includes(keyword)
            );

            if (containsFlaggedKeyword) {
                // ⚠️ FLAGGED: Contains sensitive content indicator
                sensitivityScore = 85;
                classification = 'flagged';
            } else {
                // ✅ SAFE: No sensitive content detected
                sensitivityScore = 15;
                classification = 'safe';
            }

            // Update video with results
            video.status = 'completed';
            video.processingProgress = 100;
            video.sensitivityScore = Math.round(sensitivityScore);
            video.classification = classification;
            video.processingDetails = {
                ...video.processingDetails,
                completedAt: new Date()
            };
            await video.save();

            // Emit completion
            this.emitProgress(userId, videoId, {
                status: 'completed',
                progress: 100,
                message: 'Analysis complete!',
                result: {
                    sensitivityScore: video.sensitivityScore,
                    classification: video.classification
                }
            });

            return video;
        } catch (error) {
            // Handle processing error
            const video = await Video.findById(videoId);
            if (video) {
                video.status = 'failed';
                video.processingDetails = {
                    ...video.processingDetails,
                    errorMessage: error.message
                };
                await video.save();

                this.emitProgress(userId, videoId, {
                    status: 'failed',
                    progress: 0,
                    message: `Processing failed: ${error.message}`
                });
            }
            throw error;
        }
    }

    // Emit progress update via Socket.io
    emitProgress(userId, videoId, data) {
        if (this.io) {
            // Emit to specific user room
            this.io.to(`user_${userId}`).emit('processingProgress', {
                videoId,
                ...data
            });

            // Also emit to video-specific room
            this.io.to(`video_${videoId}`).emit('processingProgress', {
                videoId,
                ...data
            });
        }
    }

    // Helper delay function
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = VideoProcessor;
