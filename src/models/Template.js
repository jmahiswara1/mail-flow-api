const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String
    },
    subject: {
        type: String
    },
    bodyHtml: {
        type: String,
        required: true
    },
    bodyText: {
        type: String
    },
    category: {
        type: String,
        default: 'General'
    },
    variables: [{
        type: String
    }],
    isPublic: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Template', TemplateSchema);
