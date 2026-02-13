const mongoose = require('mongoose');

const SubscriberSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    firstName: {
        type: String,
        trim: true
    },
    lastName: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    customFields: {
        type: Map,
        of: String
    },
    status: {
        type: String,
        enum: ['active', 'unsubscribed', 'bounced'],
        default: 'active'
    },
    tags: [{
        type: String,
        trim: true
    }],
    source: {
        type: String,
        default: 'manual'
    },
    subscribedAt: {
        type: Date,
        default: Date.now
    },
    unsubscribedAt: {
        type: Date
    }
}, {
    timestamps: true
});

// Indexes for performance
SubscriberSchema.index({ status: 1 });
SubscriberSchema.index({ tags: 1 });

module.exports = mongoose.model('Subscriber', SubscriberSchema);
