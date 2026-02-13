const mongoose = require('mongoose');

const TrackingLinkSchema = new mongoose.Schema({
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
    trackingId: {
        type: String,
        required: true,
        unique: true
    },
    originalUrl: {
        type: String,
        required: true
    },
    clicks: {
        type: Number,
        default: 0
    },
    lastClickedAt: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

TrackingLinkSchema.index({ campaignId: 1 });

module.exports = mongoose.model('TrackingLink', TrackingLinkSchema);
