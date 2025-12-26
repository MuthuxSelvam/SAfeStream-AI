const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot be more than 500 characters']
    },
    filename: {
        type: String,
        required: true
    },
    originalName: {
        type: String,
        required: true
    },
    mimetype: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    duration: {
        type: Number,
        default: 0
    },
    // Processing fields
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },
    processingProgress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    sensitivityScore: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    classification: {
        type: String,
        enum: ['pending', 'safe', 'flagged'],
        default: 'pending'
    },
    processingDetails: {
        startedAt: Date,
        completedAt: Date,
        errorMessage: String
    },
    // Multi-tenant fields
    owner: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    organization: {
        type: String,
        default: 'default'
    },
    // Metadata
    tags: [{
        type: String
    }],
    thumbnail: {
        type: String
    }
}, {
    timestamps: true
});

// Index for efficient queries
VideoSchema.index({ owner: 1, status: 1 });
VideoSchema.index({ organization: 1 });
VideoSchema.index({ classification: 1 });

module.exports = mongoose.model('Video', VideoSchema);
