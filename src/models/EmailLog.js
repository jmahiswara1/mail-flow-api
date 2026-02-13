const mongoose = require('mongoose');

const EmailLogSchema = new mongoose.Schema({
    campaignId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campaign',
        required: true
    },
    subscriberId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscriber',
        required: true
    },
    email: {
        type: String,
        required: true
    },
    subject: {
        type: String
    },
    status: {
        type: String,
        enum: ['queued', 'sending', 'sent', 'failed', 'delivered', 'bounced', 'opened', 'clicked'],
        default: 'queued'
    },
    sentAt: {
        type: Date
    },
    deliveredAt: {
        type: Date
    },
    openedAt: {
        type: Date
    },
    clickedAt: {
        type: Date
    },
    bouncedAt: {
        type: Date
    },
    error: {
        type: String
    },
    retryCount: {
        type: Number,
        default: 0
    },
    messageId: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Indexes for fast lookups
EmailLogSchema.index({ campaignId: 1, status: 1 });
EmailLogSchema.index({ subscriberId: 1 });
EmailLogSchema.index({ email: 1 });

module.exports = mongoose.model('EmailLog', EmailLogSchema);
