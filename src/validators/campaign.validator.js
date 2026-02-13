const Joi = require('joi');

const campaignSchema = Joi.object({
    name: Joi.string().required().messages({
        'string.empty': 'Campaign name is required',
        'any.required': 'Campaign name is required'
    }),
    subject: Joi.string().required().messages({
        'string.empty': 'Email subject is required',
        'any.required': 'Email subject is required'
    }),
    fromName: Joi.string().required().messages({
        'string.empty': 'Sender name is required',
        'any.required': 'Sender name is required'
    }),
    fromEmail: Joi.string().email().required().messages({
        'string.email': 'Sender email must be a valid email address',
        'string.empty': 'Sender email is required',
        'any.required': 'Sender email is required'
    }),
    replyTo: Joi.string().email().allow('', null).messages({
        'string.email': 'Reply-to email must be a valid email address'
    }),
    bodyHtml: Joi.string().required().messages({
        'string.empty': 'Email content (HTML) is required',
        'any.required': 'Email content (HTML) is required'
    }),
    bodyText: Joi.string().allow('', null),
    targetType: Joi.string().valid('all', 'tags', 'custom').messages({
        'any.only': 'Target type must be one of: all, tags, custom'
    }),
    targetTags: Joi.array().items(Joi.string()),
    sendImmediately: Joi.boolean(),
    scheduledAt: Joi.date().iso().allow(null).messages({
        'date.format': 'Scheduled date must be in ISO format'
    })
});

const updateCampaignSchema = Joi.object({
    name: Joi.string(),
    subject: Joi.string(),
    fromName: Joi.string(),
    fromEmail: Joi.string().email().messages({
        'string.email': 'Sender email must be a valid email address'
    }),
    replyTo: Joi.string().email().allow('', null).messages({
        'string.email': 'Reply-to email must be a valid email address'
    }),
    bodyHtml: Joi.string(),
    bodyText: Joi.string().allow('', null),
    targetType: Joi.string().valid('all', 'tags', 'custom').messages({
        'any.only': 'Target type must be one of: all, tags, custom'
    }),
    targetTags: Joi.array().items(Joi.string()),
    sendImmediately: Joi.boolean(),
    scheduledAt: Joi.date().iso().allow(null).messages({
        'date.format': 'Scheduled date must be in ISO format'
    }),
    status: Joi.string().valid('draft', 'scheduled', 'paused', 'cancelled').messages({
        'any.only': 'Status must be one of: draft, scheduled, paused, cancelled'
    })
});

module.exports = {
    campaignSchema,
    updateCampaignSchema
};
