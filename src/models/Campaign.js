const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    subject: {
        type: String,
        required: true
    },
    fromName: {
        type: String,
        required: true
    },
    fromEmail: {
        type: String,
        required: true
    },
    replyTo: {
        type: String
    },
    bodyHtml: {
        type: String,
        required: true
    },
    bodyText: {
        type: String
    },
    targetType: {
        type: String,
        enum: ['all', 'tags', 'custom'],
        default: 'all'
    },
    targetTags: [{
        type: String
    }],
    targetSubscriberIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscriber'
    }],
    status: {
        type: String,
        enum: ['draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled'],
        default: 'draft'
    },
    scheduledAt: {
        type: Date
    },
    sendImmediately: {
        type: Boolean,
        default: false
    },
    stats: {
        totalRecipients: { type: Number, default: 0 },
        sent: { type: Number, default: 0 },
        failed: { type: Number, default: 0 },
        pending: { type: Number, default: 0 },
        delivered: { type: Number, default: 0 },
        opened: { type: Number, default: 0 },
        clicked: { type: Number, default: 0 },
        bounced: { type: Number, default: 0 },
        unsubscribed: { type: Number, default: 0 }
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    sentAt: {
        type: Date
    },
    completedAt: {
        type: Date
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Campaign', CampaignSchema);
